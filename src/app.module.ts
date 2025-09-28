/**
 * Root Application Module
 * 
 * This is the main module that bootstraps the entire MP3 to MP4 converter application.
 * It configures static file serving for the frontend and imports all feature modules.
 * 
 * Module Structure:
 * - ServeStaticModule: Serves the frontend HTML/CSS/JS files
 * - ConversionModule: Handles MP3 to MP4 conversion logic
 * - LoggingModule: Provides centralized logging functionality
 * 
 * The application serves a single-page application (SPA) frontend while providing
 * RESTful API endpoints for file conversion operations.
 */

import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { ConversionModule } from './conversion/conversion.module';
import { LoggingModule } from './logging/logging.module';

/**
 * Root application module that configures all application features
 * 
 * @module AppModule
 */
@Module({
  imports: [
    // Configure static file serving for the frontend application
    // Serves HTML, CSS, JS files from the 'public' directory
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'), // Path to static files
      serveRoot: '/', // Serve from root URL path
    }),
    
    // Import conversion feature module
    // Provides MP3 to MP4 conversion functionality and API endpoints
    ConversionModule,
    
    // Import logging module (global)
    // Provides centralized logging with file rotation and console output
    LoggingModule,
  ],
})
export class AppModule {}
