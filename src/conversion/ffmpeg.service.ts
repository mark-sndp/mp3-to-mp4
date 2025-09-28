/**
 * FFmpeg Service
 * 
 * Provides a wrapper around FFmpeg operations for audio-to-video conversion.
 * This service handles the technical aspects of combining audio files with
 * static images to create MP4 video files using the fluent-ffmpeg library.
 * 
 * Key Features:
 * - Audio-to-video conversion with static image overlay
 * - Real-time progress logging and monitoring
 * - Error handling and process management
 * - Optimized encoding settings for web playback
 * - Audio metadata extraction and analysis
 * 
 * FFmpeg Configuration:
 * - Video codec: libx264 (H.264) for wide compatibility
 * - Audio codec: AAC with 192k bitrate for quality
 * - Container format: MP4 with fast-start for web streaming
 * - Image handling: Loop static image for video duration
 * - Pixel format: yuv420p for maximum compatibility
 * 
 * Process Management:
 * - Uses fluent-ffmpeg for simplified FFmpeg operations
 * - Promise-based interface for async/await compatibility
 * - Comprehensive event handling and progress monitoring
 * - Proper error propagation and logging
 * 
 * @service FfmpegService
 */

import { Injectable } from '@nestjs/common';
import * as ffmpeg from 'fluent-ffmpeg';
import { CustomLogger } from '../logging/custom-logger.service';

/**
 * Service that provides FFmpeg operations for audio-video conversion
 * 
 * Wraps fluent-ffmpeg operations in a Promise-based interface with
 * comprehensive logging, progress monitoring, and error handling.
 */
@Injectable()
export class FfmpegService {
  /**
   * Initialize FFmpeg service with logging capability
   * 
   * @param logger - Custom logger for process monitoring and error tracking
   */
  constructor(private readonly logger: CustomLogger) {}

  /**
   * Convert audio file to MP4 video with static image overlay
   * 
   * This method combines an audio file (typically MP3) with a static image
   * to create an MP4 video file. The image is looped for the entire duration
   * of the audio track, creating a music video-style output.
   * 
   * Process:
   * 1. Load static image as video input (with loop)
   * 2. Load audio file as audio input
   * 3. Combine both inputs with optimized encoding settings
   * 4. Output MP4 with web-optimized settings
   * 
   * @param audioPath - Path to the input audio file (MP3)
   * @param imagePath - Path to the cover art image file
   * @param outputPath - Path where the output MP4 file will be saved
   * @returns Promise that resolves when conversion is complete
   * 
   * @throws Error when FFmpeg process fails or encounters encoding issues
   */
  async convertAudioToVideo(
    audioPath: string,
    imagePath: string,
    outputPath: string,
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      // Log the start of conversion with all input parameters
      this.logger.log('Starting FFmpeg conversion', {
        audioPath,
        imagePath,
        outputPath,
      });

      // Create FFmpeg command with fluent-ffmpeg builder pattern
      const command = ffmpeg()
        // First input: Static image (will be looped for video duration)
        .input(imagePath)
        .inputOptions(['-loop 1']) // Loop the single image indefinitely
        
        // Second input: Audio file (MP3)
        .input(audioPath)
        
        // Output encoding options for optimized MP4 creation
        .outputOptions([
          '-c:v libx264',          // H.264 video codec for wide compatibility
          '-tune stillimage',      // Optimize encoder for static images
          '-c:a aac',              // AAC audio codec for web standards
          '-b:a 192k',             // Audio bitrate (192 kbps for good quality)
          '-pix_fmt yuv420p',      // Pixel format for maximum device compatibility
          '-shortest',             // Stop when shortest input ends (audio duration)
          '-movflags +faststart',  // Enable fast start for web streaming
        ])
        .output(outputPath) // Set output file path
        
        // Event handler: Process started
        .on('start', (commandLine) => {
          this.logger.log('FFmpeg process started', { commandLine });
        })
        
        // Event handler: Progress updates during conversion
        .on('progress', (progress) => {
          this.logger.debug('FFmpeg progress', {
            percent: progress.percent,          // Completion percentage
            currentKbps: progress.currentKbps,  // Current processing speed
            targetSize: progress.targetSize,    // Estimated output file size
            timemark: progress.timemark,        // Current time position
          });
          
          // TODO: Emit progress via WebSocket for real-time frontend updates
          // this.emitProgress(progress);
        })
        
        // Event handler: Successful completion
        .on('end', () => {
          this.logger.log('FFmpeg conversion completed successfully');
          resolve(); // Resolve the Promise
        })
        
        // Event handler: Error during conversion
        .on('error', (error) => {
          this.logger.error('FFmpeg conversion failed', { 
            error: error.message, 
            stack: error.stack 
          });
          reject(error); // Reject the Promise with error
        });

      // Start the FFmpeg process
      command.run();
    });
  }

  /**
   * Extract metadata information from audio file
   * 
   * Uses FFprobe (part of FFmpeg suite) to analyze audio files and extract
   * technical metadata such as duration, bitrate, format, and codec information.
   * This information can be useful for validation, progress estimation, and
   * conversion optimization.
   * 
   * Extracted Information:
   * - Duration (in seconds)
   * - Audio format and codec
   * - Sample rate and channels
   * - Bitrate and file size
   * - Additional format-specific metadata
   * 
   * @param audioPath - Path to the audio file to analyze
   * @returns Promise resolving to complete metadata object
   * 
   * @throws Error when file cannot be read or analyzed
   */
  async getAudioInfo(audioPath: string): Promise<any> {
    return new Promise((resolve, reject) => {
      // Use FFprobe to extract comprehensive metadata from audio file
      ffmpeg.ffprobe(audioPath, (error, metadata) => {
        if (error) {
          // Log and propagate errors (file not found, corrupted, unsupported format)
          this.logger.error('Failed to get audio info', { 
            error: error.message, 
            audioPath 
          });
          reject(error);
        } else {
          // Log successful metadata extraction with key information
          this.logger.debug('Audio info retrieved successfully', { 
            audioPath, 
            duration: metadata?.format?.duration 
          });
          
          // Return complete metadata object for further processing
          resolve(metadata);
        }
      });
    });
  }

  /**
   * TODO: Implement WebSocket progress emission for real-time updates
   * 
   * This method would emit conversion progress to connected frontend clients
   * via WebSocket, enabling real-time progress bars and status updates.
   * 
   * Implementation considerations:
   * - WebSocket gateway integration
   * - Progress throttling to avoid excessive updates
   * - Client connection management
   * - Error state broadcasting
   * 
   * @param progress - FFmpeg progress object with percentage and timing data
   */
  // private emitProgress(progress: any): void {
  //   // This will be implemented when WebSocket gateway is added
  //   // Example: this.websocketGateway.emitProgress(progress);
  // }
}
