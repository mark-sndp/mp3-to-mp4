/**
 * MP3 to MP4 Converter - Application Bootstrap
 * 
 * This is the main entry point for the NestJS application that provides
 * MP3 to MP4 conversion functionality with optional cover art processing.
 * 
 * Features:
 * - RESTful API for file conversion
 * - Static file serving for frontend
 * - Global validation and error handling
 * - CORS configuration for cross-origin requests
 * 
 * @author Mark Sandeep
 * @email marksndp@gmail.com
 * @version 1.0.0
 */

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';
import { ValidationPipe } from '@nestjs/common';

/**
 * Bootstrap function that initializes and starts the NestJS application
 * 
 * Configures:
 * - CORS settings for frontend communication
 * - Global validation pipes for request validation
 * - Application port and startup logging
 * 
 * @returns Promise<void>
 */
async function bootstrap(): Promise<void> {
  // Create the NestJS application instance
  const app = await NestFactory.create(AppModule);
  
  // Enable CORS for frontend communication
  // Allows the frontend served on port 3002 to communicate with the API
  app.enableCors({
    origin: ['http://localhost:3002', 'http://127.0.0.1:3002'], // Allowed origins
    methods: ['GET', 'POST', 'PUT', 'DELETE'], // Allowed HTTP methods
    allowedHeaders: ['Content-Type', 'Authorization'], // Allowed headers
    credentials: true, // Allow cookies and credentials
  });

  // Configure global validation pipe for all incoming requests
  // This ensures all request data is validated against DTOs and class validators
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // Strip properties that don't have decorators
    forbidNonWhitelisted: true, // Throw error if non-whitelisted properties are present
    transform: true, // Automatically transform payloads to DTO instances
  }));

  // Get port from environment variable or default to 3002
  const port = process.env.PORT || 3002;
  
  // Start the HTTP server
  await app.listen(port);
  
  // Log successful startup message
  Logger.log(`🚀 Application is running on: http://localhost:${port}`, 'Bootstrap');
}

// Start the application
bootstrap().catch(error => {
  Logger.error('Failed to start application', error, 'Bootstrap');
  process.exit(1);
});
