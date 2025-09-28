/**
 * Image Processing Service
 * 
 * Handles all image-related operations for the MP3 to MP4 conversion process.
 * This service provides strict aspect ratio validation and default cover art
 * generation to ensure consistent video output quality.
 * 
 * Key Features:
 * - Strict aspect ratio validation (1:1 square or 16:9 widescreen only)
 * - Default cover art generation with music-themed graphics
 * - Image metadata extraction and analysis
 * - SVG-based vector graphics for scalable cover art
 * - High-quality JPEG output for video compatibility
 * 
 * Aspect Ratio Policy:
 * - Only accepts images with 1:1 (square) or 16:9 (widescreen) aspect ratios
 * - Uses tolerance of 0.05 for aspect ratio matching to account for minor variations
 * - Rejects all other aspect ratios to maintain video quality consistency
 * - Provides clear error messages for rejected images
 * 
 * Default Cover Art:
 * - Creates 800x800 pixel square images with music note graphics
 * - Uses SVG for crisp vector graphics that scale well
 * - Black background with white semi-transparent music symbols
 * - Outputs high-quality JPEG (90% quality) for compatibility
 * 
 * @service ImageProcessingService
 */

import { Injectable } from '@nestjs/common';
import * as sharp from 'sharp';
import { CustomLogger } from '../logging/custom-logger.service';
import { promises as fs } from 'fs';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';

/**
 * Service that handles image processing and validation for cover art
 * 
 * Provides strict aspect ratio validation and default cover art generation
 * using the Sharp image processing library for high-performance operations.
 */
@Injectable()
export class ImageProcessingService {

  /**
   * Initialize image processing service with logging capability
   * 
   * @param logger - Custom logger for process monitoring and error tracking
   */
  constructor(private readonly logger: CustomLogger) {}

  /**
   * Process and validate uploaded cover art image
   * 
   * This method performs strict aspect ratio validation on uploaded images.
   * Only images with 1:1 (square) or 16:9 (widescreen) aspect ratios are accepted
   * to ensure consistent video output quality and maintain visual standards.
   * 
   * Validation Process:
   * 1. Extract image metadata (dimensions, format, etc.)
   * 2. Calculate precise aspect ratio
   * 3. Check against acceptable ratios with tolerance
   * 4. Accept or reject based on aspect ratio compliance
   * 
   * Accepted Aspect Ratios:
   * - 1:1 (1.0) - Perfect square images
   * - 16:9 (1.778) - Widescreen format
   * - Tolerance: ±0.05 to account for minor variations
   * 
   * @param imagePath - Path to the uploaded image file
   * @returns Promise resolving to the validated image path
   * 
   * @throws Error when image aspect ratio is not 1:1 or 16:9
   */
  async processImage(imagePath: string): Promise<string> {
    try {
      // Load image with Sharp for metadata extraction
      const image = sharp(imagePath);
      const metadata = await image.metadata();
      
      // Log image characteristics for debugging and monitoring
      this.logger.log('Processing image', {
        width: metadata.width,
        height: metadata.height,
        format: metadata.format,
      });

      // Calculate precise aspect ratio (width/height)
      const aspectRatio = metadata.width / metadata.height;
      
      // Check if image matches acceptable aspect ratios with tolerance
      const is1to1 = Math.abs(aspectRatio - 1) < 0.05;           // 1:1 square (±5% tolerance)
      const is16to9 = Math.abs(aspectRatio - (16/9)) < 0.05;     // 16:9 widescreen (±5% tolerance)

      // Reject images that don't match acceptable aspect ratios
      if (!is1to1 && !is16to9) {
        const errorMessage = `Invalid aspect ratio. Image must be 1:1 (square) or 16:9 (widescreen). Current ratio: ${aspectRatio.toFixed(2)}:1`;
        
        this.logger.error('Image rejected due to invalid aspect ratio', { 
          aspectRatio, 
          width: metadata.width, 
          height: metadata.height 
        });
        
        throw new Error(errorMessage);
      }

      // Image passes validation - log acceptance and return path
      this.logger.log('Image aspect ratio is acceptable', { 
        aspectRatio: aspectRatio.toFixed(2),
        type: is1to1 ? '1:1 (square)' : '16:9 (widescreen)'
      });
      
      // Return the original image path (no processing needed for valid images)
      return imagePath;
    } catch (error) {
      // Log processing errors and re-throw for controller handling
      this.logger.error('Image processing failed', { 
        error: error.message, 
        stack: error.stack 
      });
      throw error;
    }
  }

  /**
   * Create a default cover art image for MP3 files without custom artwork
   * 
   * Generates a professional-looking music-themed cover image when users don't
   * provide their own cover art. The image features a stylized music note design
   * on a black background with decorative elements.
   * 
   * Design Features:
   * - 800x800 pixel square format (1:1 aspect ratio)
   * - Black background for professional appearance
   * - White semi-transparent music note graphics
   * - Vector-based SVG design for crisp scaling
   * - Additional decorative musical elements (notes, dots)
   * - High-quality JPEG output (90% quality)
   * 
   * Technical Implementation:
   * - Uses SVG for scalable vector graphics
   * - Sharp library for SVG-to-JPEG conversion
   * - UUID-based filename to prevent conflicts
   * - Consistent branding and visual style
   * 
   * @returns Promise resolving to the path of the created default cover image
   * 
   * @throws Error when image creation or file writing fails
   */
  async createDefaultCoverImage(): Promise<string> {
    // Define image dimensions (square format for 1:1 aspect ratio)
    const size = 800;
    
    // Generate unique output path to prevent filename conflicts
    const outputPath = join(process.cwd(), 'uploads', `default-cover-${uuidv4()}.jpg`);

    // Create SVG markup for music-themed cover art
    // Uses vector graphics for crisp, scalable design
    const svgImage = `
      <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
        <!-- Black background fill -->
        <rect width="100%" height="100%" fill="#000000"/>
        
        <!-- Centered music graphics group -->
        <g transform="translate(${size/2}, ${size/2})">
          <!-- Main music note structure -->
          <!-- Note head: circular base of the music note -->
          <circle cx="-30" cy="50" r="25" fill="#ffffff" opacity="0.8"/>
          
          <!-- Note stem: vertical line of the music note -->
          <rect x="-15" y="-80" width="8" height="130" fill="#ffffff" opacity="0.8"/>
          
          <!-- Note flag: curved flag at top of stem -->
          <path d="M -7 -80 Q 20 -90 40 -70 Q 45 -60 35 -50 L -7 -40 Z" fill="#ffffff" opacity="0.8"/>
          
          <!-- Decorative musical elements -->
          <!-- Small floating notes for visual interest -->
          <circle cx="0" cy="-100" r="3" fill="#ffffff" opacity="0.6"/>
          <circle cx="20" cy="-110" r="2" fill="#ffffff" opacity="0.6"/>
          <circle cx="-15" cy="-95" r="2" fill="#ffffff" opacity="0.6"/>
          <circle cx="35" cy="-85" r="2" fill="#ffffff" opacity="0.6"/>
        </g>
      </svg>
    `;

    // Convert SVG to high-quality JPEG using Sharp
    await sharp(Buffer.from(svgImage))
      .jpeg({ quality: 90 }) // High quality setting for professional appearance
      .toFile(outputPath);   // Write to generated file path

    // Log successful creation with details
    this.logger.log('Default cover image created', { 
      outputPath, 
      size: `${size}x${size}` 
    });

    // Return path to the created image file
    return outputPath;
  }
}
