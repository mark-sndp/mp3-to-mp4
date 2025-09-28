/**
 * Custom Logger Service
 * 
 * A comprehensive logging service built on Winston that provides structured logging
 * with multiple transport options. This service implements NestJS's LoggerService
 * interface to integrate seamlessly with the framework's logging system.
 * 
 * Features:
 * - Multiple log levels (error, warn, info, debug, verbose)
 * - Console output with color formatting and custom formatting
 * - Daily rotating file logs with compression and retention limits
 * - Separate error log files for critical issues
 * - Structured log format with timestamps and context
 * - Error stack trace logging
 * - Automatic log directory creation
 * - Environment-based log level configuration
 * 
 * Configuration:
 * - Log files: logs/application-YYYY-MM-DD.log (all logs)
 * - Error files: logs/error-YYYY-MM-DD.log (errors only)
 * - Max file size: 20MB with compression
 * - Retention: 14 days (general), 30 days (errors)
 * - Default level: info (configurable via LOG_LEVEL env var)
 * 
 * @service CustomLogger
 */

import { Injectable, LoggerService } from '@nestjs/common';
import * as winston from 'winston';
import * as DailyRotateFile from 'winston-daily-rotate-file';

/**
 * Enumeration of available log levels
 * 
 * Used for type safety and to ensure consistent log level usage
 * throughout the application.
 */
export enum LogLevel {
  ERROR = 'error',
  WARN = 'warn', 
  INFO = 'info',
  DEBUG = 'debug',
  VERBOSE = 'verbose',
}

/**
 * Custom logger service that provides structured logging with multiple transports
 * 
 * Implements NestJS LoggerService interface for framework integration.
 * Uses Winston as the underlying logging library with custom configuration.
 */
@Injectable()
export class CustomLogger implements LoggerService {
  /**
   * Winston logger instance with configured transports and formatting
   */
  private readonly logger: winston.Logger;

  /**
   * Initialize the logger with Winston configuration
   * 
   * Sets up console and file transports with appropriate formatting,
   * creates the logging directory structure if it doesn't exist,
   * and configures log levels based on environment variables.
   */
  constructor() {
    // Get log level from environment variable or default to INFO
    const logLevel = process.env.LOG_LEVEL || LogLevel.INFO;
    
    // Create logs directory if it doesn't exist
    // This ensures the application doesn't crash when trying to write log files
    const fs = require('fs');
    const logsDir = './logs';
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true });
    }

    // Create Winston logger instance with multiple transports and formatting
    this.logger = winston.createLogger({
      // Set logging level (error, warn, info, debug, verbose)
      level: logLevel,
      
      // Default format applied to all transports unless overridden
      format: winston.format.combine(
        winston.format.timestamp({
          format: 'YYYY-MM-DD HH:mm:ss', // Human-readable timestamp format
        }),
        winston.format.errors({ stack: true }), // Include error stack traces
        winston.format.json(), // JSON format for structured logging
      ),
      
      // Configure multiple transport options for different output destinations
      transports: [
        // Console transport - for development and real-time monitoring
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.colorize(), // Add colors for better readability
            winston.format.simple(), // Simple format base
            
            // Custom printf format for console output
            winston.format.printf(({ timestamp, level, message, context, ...meta }) => {
              const contextStr = context ? `[${context}] ` : ''; // Add context if available
              const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : ''; // Add metadata
              return `${timestamp} ${level}: ${contextStr}${message}${metaStr}`;
            }),
          ),
        }),
        
        // Daily rotating file transport for all log levels
        // Creates new file each day and compresses old files
        new DailyRotateFile({
          filename: './logs/application-%DATE%.log', // File naming pattern with date
          datePattern: 'YYYY-MM-DD', // Date format for file rotation
          zippedArchive: true, // Compress old log files to save space
          maxSize: '20m', // Maximum file size before rotation
          maxFiles: '14d', // Keep logs for 14 days
          format: winston.format.combine(
            winston.format.timestamp(), // Add timestamp
            winston.format.json(), // JSON format for easier parsing
          ),
        }),
        
        // Separate transport for error logs only
        // Keeps errors separate for easier monitoring and alerting
        new DailyRotateFile({
          filename: './logs/error-%DATE%.log', // Error-specific log files
          datePattern: 'YYYY-MM-DD',
          zippedArchive: true,
          maxSize: '20m',
          maxFiles: '30d', // Keep error logs longer (30 days)
          level: 'error', // Only log error level and above
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.json(),
          ),
        }),
      ],
    });
  }

  /**
   * Log informational messages
   * 
   * Used for general application flow information, successful operations,
   * and other non-critical events that are useful for monitoring.
   * 
   * @param message - The message to log
   * @param context - Optional context (string for class/module name, object for metadata)
   */
  log(message: string, context?: string | object): void {
    if (typeof context === 'string') {
      this.logger.info(message, { context });
    } else {
      this.logger.info(message, context);
    }
  }

  /**
   * Log error messages with optional stack trace
   * 
   * Used for logging errors, exceptions, and critical issues that require attention.
   * Automatically written to both general and error-specific log files.
   * 
   * @param message - The error message
   * @param trace - Optional stack trace (string) or additional error metadata (object)
   * @param context - Optional context identifier (e.g., class name, module)
   */
  error(message: string, trace?: string | object, context?: string): void {
    if (typeof trace === 'string') {
      this.logger.error(message, { trace, context });
    } else {
      this.logger.error(message, { ...trace, context });
    }
  }

  /**
   * Log warning messages
   * 
   * Used for potentially problematic situations that don't prevent operation
   * but should be monitored (e.g., deprecated features, recoverable errors).
   * 
   * @param message - The warning message
   * @param context - Optional context (string for class/module name, object for metadata)
   */
  warn(message: string, context?: string | object): void {
    if (typeof context === 'string') {
      this.logger.warn(message, { context });
    } else {
      this.logger.warn(message, context);
    }
  }

  /**
   * Log debug messages (only shown when debug level is enabled)
   * 
   * Used for detailed diagnostic information, typically only enabled
   * during development or troubleshooting.
   * 
   * @param message - The debug message
   * @param context - Optional context (string for class/module name, object for metadata)
   */
  debug(message: string, context?: string | object): void {
    if (typeof context === 'string') {
      this.logger.debug(message, { context });
    } else {
      this.logger.debug(message, context);
    }
  }

  /**
   * Log verbose messages (most detailed logging level)
   * 
   * Used for very detailed diagnostic information, including fine-grained
   * execution flow details. Only shown when verbose level is enabled.
   * 
   * @param message - The verbose message
   * @param context - Optional context (string for class/module name, object for metadata)
   */
  verbose(message: string, context?: string | object): void {
    if (typeof context === 'string') {
      this.logger.verbose(message, { context });
    } else {
      this.logger.verbose(message, context);
    }
  }

  /**
   * Custom method for structured logging with metadata
   * 
   * Provides direct access to Winston's log method for advanced logging scenarios
   * where you need to specify the exact log level and include structured metadata.
   * 
   * @param level - The log level to use (from LogLevel enum)
   * @param message - The message to log
   * @param meta - Additional metadata to include in the log entry
   */
  logWithMeta(level: LogLevel, message: string, meta: object = {}): void {
    this.logger.log(level, message, meta);
  }
}
