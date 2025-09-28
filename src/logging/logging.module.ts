/**
 * Global Logging Module
 * 
 * This module provides centralized logging functionality throughout the application.
 * It configures a custom Winston-based logger with multiple transport options and
 * makes it available globally to all other modules.
 * 
 * Features:
 * - File-based logging with daily rotation
 * - Console logging with colored output
 * - Structured logging with timestamps and levels
 * - Global availability across all modules
 * 
 * @module LoggingModule
 */

import { Global, Module } from '@nestjs/common';
import { CustomLogger } from './custom-logger.service';

/**
 * Global logging module that provides centralized logging services
 * 
 * The @Global() decorator makes this module available throughout the entire
 * application without needing to import it in every module.
 */
@Global()
@Module({
  providers: [
    // Custom Winston-based logger service
    CustomLogger
  ],
  exports: [
    // Export logger for use in other modules
    CustomLogger
  ],
})
export class LoggingModule {}
