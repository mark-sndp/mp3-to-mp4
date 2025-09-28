/**
 * Conversion Controller
 * 
 * Handles HTTP requests for MP3 to MP4 conversion operations.
 * Provides RESTful endpoints for file upload and conversion processing.
 * 
 * Features:
 * - Multi-part file upload handling (MP3 + optional cover art)
 * - File validation and size limits
 * - UUID-based temporary file naming
 * - Comprehensive error handling and logging
 * - Real-time conversion progress updates
 * 
 * Endpoints:
 * - POST /api/conversion/convert - Upload and convert MP3 to MP4
 * 
 * File Upload Constraints:
 * - MP3 files: Required, max 50MB
 * - Cover art: Optional, max 50MB, image formats only
 * - Aspect ratios: Must be 1:1 (square) or 16:9 (widescreen) only
 * 
 * @controller ConversionController
 */

import { 
  Controller, 
  Post, 
  UploadedFiles, 
  UseInterceptors, 
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { ConversionService } from './conversion.service';
import { CustomLogger } from '../logging/custom-logger.service';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';

/**
 * Controller that handles MP3 to MP4 conversion HTTP requests
 * 
 * All conversion endpoints are prefixed with '/api/conversion'
 */
@Controller('api/conversion')
export class ConversionController {

  /**
   * Initialize the controller with required services
   * 
   * @param conversionService - Service that orchestrates the conversion process
   * @param logger - Custom logger for request tracking and error logging
   */
  constructor(
    private readonly conversionService: ConversionService,
    private readonly logger: CustomLogger,
  ) {}

  /**
   * Convert MP3 to MP4 with optional cover art
   * 
   * Accepts multipart form data with an MP3 audio file and optional cover art image.
   * Validates file types, sizes, and image aspect ratios before processing.
   * 
   * @param files - Object containing uploaded files (mp3File and optional coverImage)
   * @returns Success message with conversion details or error response
   * 
   * @throws BadRequestException - When files are missing or invalid
   * @throws InternalServerErrorException - When conversion process fails
   */
  @Post('convert')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        // Audio file field - required MP3 file
        { name: 'mp3File', maxCount: 1 },
        // Cover art field - optional image file
        { name: 'coverImage', maxCount: 1 },
      ],
      {
        // Configure disk storage for uploaded files
        storage: diskStorage({
          destination: './uploads', // Directory for uploaded files
          
          // Generate unique filenames using UUID to prevent conflicts
          filename: (req, file, callback) => {
            const uniqueSuffix = uuidv4(); // Generate unique identifier
            const ext = extname(file.originalname); // Preserve original extension
            callback(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
          },
        }),
        
        // File type validation filter
        fileFilter: (req, file, callback) => {
          // Validate audio files (audio/* mimetype)
          if (file.fieldname === 'mp3File') {
            if (!file.mimetype.includes('audio')) {
              return callback(new BadRequestException('Only audio files are allowed for MP3'), false);
            }
          } 
          // Validate cover art images (image/* mimetype)
          else if (file.fieldname === 'coverImage') {
            if (!file.mimetype.includes('image')) {
              return callback(new BadRequestException('Only image files are allowed for cover'), false);
            }
          }
          callback(null, true); // Accept valid files
        },
        
        // File size limits
        limits: {
          fileSize: 50 * 1024 * 1024, // 50MB maximum file size
        },
      },
    ),
  )
  async convertToMp4(
    @UploadedFiles()
    files: { mp3File?: Express.Multer.File[]; coverImage?: Express.Multer.File[] },
  ) {
    // Log the incoming conversion request
    this.logger.log('Conversion request received', 'ConversionController');

    try {
      // Validate that the required audio file is provided
      if (!files.mp3File || files.mp3File.length === 0) {
        this.logger.warn('No audio file provided', 'ConversionController');
        throw new BadRequestException('MP3 audio file is required');
      }

      // Extract the uploaded files
      const mp3File = files.mp3File[0]; // Required MP3 file
      const coverImageFile = files.coverImage?.[0]; // Optional cover art image

      // Log the files being processed
      this.logger.log(
        `Converting file: ${mp3File.originalname}${coverImageFile ? ` with cover art: ${coverImageFile.originalname}` : ''}`,
        'ConversionController',
      );

      // Delegate the actual conversion process to the service layer
      // This separation of concerns keeps the controller focused on HTTP handling
      const result = await this.conversionService.convertMp3ToMp4(
        mp3File, // MP3 file object
        coverImageFile, // Optional cover art file object
      );

      // Log successful completion
      this.logger.log('Conversion completed successfully', 'ConversionController');

      // Return success response with conversion details
      return {
        success: true,
        message: 'Conversion completed successfully',
        outputFile: result.outputFile, // Name of generated MP4 file
        duration: result.duration, // Duration of conversion process in milliseconds
      };
    } catch (error) {
      // Log conversion errors with full context
      this.logger.error(
        `Conversion failed: ${error.message}`,
        error.stack,
        'ConversionController',
      );

      // Re-throw BadRequestExceptions (validation errors) as-is
      // These are client errors that should be returned with 400 status
      if (error instanceof BadRequestException) {
        throw error;
      }

      // Wrap all other errors as internal server errors
      // This prevents sensitive internal error details from being exposed
      throw new InternalServerErrorException(
        'An error occurred during conversion',
      );
    }
  }
}
