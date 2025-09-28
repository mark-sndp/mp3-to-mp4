/**
 * Conversion Service
 * 
 * Orchestrates the MP3 to MP4 conversion process by coordinating multiple services
 * and managing the overall workflow. This service acts as the main business logic
 * layer for audio-to-video conversion operations.
 * 
 * Responsibilities:
 * - Coordinate FFmpeg and image processing services
 * - Manage temporary file lifecycle and cleanup
 * - Handle conversion workflow and error recovery
 * - Provide structured logging and progress tracking
 * - Ensure output directory structure exists
 * 
 * Process Flow:
 * 1. Validate input files and create output directory
 * 2. Process cover art (validate aspect ratio or create default)
 * 3. Execute FFmpeg conversion with audio and image inputs
 * 4. Clean up temporary files
 * 5. Return conversion results with timing information
 * 
 * @service ConversionService
 */

import { Injectable } from '@nestjs/common';
import { FfmpegService } from './ffmpeg.service';
import { ImageProcessingService } from './image-processing.service';
import { CustomLogger } from '../logging/custom-logger.service';
import { promises as fs } from 'fs';
import { join } from 'path';

/**
 * Result interface for conversion operations
 * 
 * Contains information about the completed conversion process
 */
export interface ConversionResult {
  /** Name of the generated MP4 output file */
  outputFile: string;
  /** Duration of the conversion process in milliseconds */
  duration: number;
}

/**
 * Service that orchestrates MP3 to MP4 conversion operations
 * 
 * Coordinates multiple specialized services to provide a complete
 * audio-to-video conversion solution with cover art support.
 */
@Injectable()
export class ConversionService {

  /**
   * Initialize the conversion service with required dependencies
   * 
   * @param ffmpegService - Service for FFmpeg audio/video operations
   * @param imageProcessingService - Service for image validation and processing
   * @param logger - Custom logger for structured logging
   */
  constructor(
    private readonly ffmpegService: FfmpegService,
    private readonly imageProcessingService: ImageProcessingService,
    private readonly logger: CustomLogger,
  ) {}

  /**
   * Convert MP3 audio file to MP4 video with optional cover art
   * 
   * This is the main conversion method that orchestrates the entire process:
   * 1. Validates inputs and prepares output directory
   * 2. Processes cover art (validates aspect ratio or creates default)
   * 3. Executes FFmpeg conversion
   * 4. Cleans up temporary files
   * 5. Returns conversion results
   * 
   * @param mp3File - Uploaded MP3 audio file to convert
   * @param coverImage - Optional cover art image file
   * @returns Promise resolving to conversion results with output file and timing
   * 
   * @throws Error when conversion fails at any stage
   */
  async convertMp3ToMp4(
    mp3File: Express.Multer.File,
    coverImage?: Express.Multer.File,
  ): Promise<ConversionResult> {
    // Record start time for performance tracking
    const startTime = Date.now();
    
    try {
      // Ensure output directory exists for generated MP4 files
      // Creates the directory recursively if it doesn't exist
      const outputDir = join(process.cwd(), 'output');
      await fs.mkdir(outputDir, { recursive: true });

      // Process cover image or create default one
      let processedImagePath: string;
      
      if (coverImage) {
        // User provided a cover image - validate and process it
        this.logger.log('Processing provided cover image', { 
          originalName: coverImage.originalname,
          size: coverImage.size 
        });
        
        // This will validate aspect ratio (1:1 or 16:9) and resize if needed
        processedImagePath = await this.imageProcessingService.processImage(coverImage.path);
      } else {
        // No cover image provided - create a default music-themed image
        this.logger.log('Using default cover image');
        processedImagePath = await this.imageProcessingService.createDefaultCoverImage();
      }

      // Generate unique output filename with timestamp
      // Replace problematic characters in ISO string for filesystem compatibility
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const outputFileName = `converted-${timestamp}.mp4`;
      const outputPath = join(outputDir, outputFileName);

      // Execute the actual audio-to-video conversion using FFmpeg
      this.logger.log('Starting FFmpeg conversion', { 
        inputAudio: mp3File.originalname,
        inputImage: processedImagePath,
        output: outputFileName 
      });

      // Delegate to FFmpeg service for the actual conversion
      // This combines the audio track with the static image to create MP4
      await this.ffmpegService.convertAudioToVideo(
        mp3File.path, // Path to uploaded MP3 file
        processedImagePath, // Path to processed cover image
        outputPath, // Path for output MP4 file
      );

      // Clean up temporary files to free disk space
      // Always clean up the uploaded MP3 and processed image
      await this.cleanupTempFiles([mp3File.path, processedImagePath]);
      
      // Also clean up the original cover image if one was provided
      if (coverImage) {
        await this.cleanupTempFiles([coverImage.path]);
      }

      // Calculate total conversion time
      const duration = Date.now() - startTime;
      
      // Log successful completion with metrics
      this.logger.log('Conversion completed', { 
        outputFile: outputFileName,
        duration: `${duration}ms` 
      });

      // Return conversion results
      return {
        outputFile: outputFileName,
        duration,
      };
    } catch (error) {
      // Log conversion failure with full error context
      this.logger.error('Conversion failed', { 
        error: error.message, 
        stack: error.stack 
      });
      
      // Re-throw the error to be handled by the controller layer
      throw error;
    }
  }

  /**
   * Clean up temporary files to free disk space
   * 
   * Attempts to delete all specified temporary files. Logs success/failure
   * for each file but doesn't throw errors if cleanup fails (non-critical).
   * 
   * This method is called after successful conversion to remove:
   * - Uploaded MP3 files
   * - Uploaded cover art images
   * - Processed/resized images
   * 
   * @param filePaths - Array of file paths to delete
   * @returns Promise that resolves when cleanup attempts are complete
   */
  private async cleanupTempFiles(filePaths: string[]): Promise<void> {
    // Iterate through all files that need to be cleaned up
    for (const filePath of filePaths) {
      try {
        // Attempt to delete the temporary file
        await fs.unlink(filePath);
        this.logger.debug('Cleaned up temporary file', { filePath });
      } catch (error) {
        // Log cleanup failures but don't throw - cleanup is non-critical
        // The conversion was successful, so we don't want to fail the entire operation
        this.logger.warn('Failed to cleanup temporary file', { 
          filePath, 
          error: error.message 
        });
      }
    }
  }
}
