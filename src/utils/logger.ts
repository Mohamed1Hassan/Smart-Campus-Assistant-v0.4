/**
 * Comprehensive Logging System
 * Centralized logging with different levels and outputs
 */

import fs from 'fs';
import path from 'path';

export enum LogLevel {
  ERROR = 0,
  WARN = 1,
  INFO = 2,
  DEBUG = 3,
  TRACE = 4
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  data?: any;
  userId?: string;
  sessionId?: string;
  requestId?: string;
  ip?: string;
  userAgent?: string;
  url?: string;
  method?: string;
  statusCode?: number;
  duration?: number;
  stack?: string;
}

export interface LoggerConfig {
  level: LogLevel;
  enableConsole: boolean;
  enableFile: boolean;
  enableDatabase: boolean;
  logDirectory: string;
  maxFileSize: number;
  maxFiles: number;
  datePattern: string;
  enableColors: boolean;
  enableTimestamp: boolean;
  enableStackTrace: boolean;
}

class Logger {
  private config: LoggerConfig;
  private logQueue: LogEntry[] = [];
  private isProcessing = false;

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = {
      level: LogLevel.INFO,
      enableConsole: true,
      enableFile: true,
      enableDatabase: false,
      logDirectory: './logs',
      maxFileSize: 10 * 1024 * 1024, // 10MB
      maxFiles: 5,
      datePattern: 'YYYY-MM-DD',
      enableColors: true,
      enableTimestamp: true,
      enableStackTrace: true,
      ...config
    };

    this.ensureLogDirectory();
    this.startLogProcessor();
  }

  private ensureLogDirectory(): void {
    if (this.config.enableFile && !fs.existsSync(this.config.logDirectory)) {
      fs.mkdirSync(this.config.logDirectory, { recursive: true });
    }
  }

  private startLogProcessor(): void {
    setInterval(() => {
      if (this.logQueue.length > 0 && !this.isProcessing) {
        this.processLogQueue();
      }
    }, 1000);
  }

  private async processLogQueue(): Promise<void> {
    this.isProcessing = true;
    const logs = [...this.logQueue];
    this.logQueue = [];

    for (const log of logs) {
      try {
        if (this.config.enableConsole) {
          this.logToConsole(log);
        }
        if (this.config.enableFile) {
          await this.logToFile(log);
        }
        if (this.config.enableDatabase) {
          await this.logToDatabase(log);
        }
      } catch (error) {
        console.error('Error processing log:', error);
      }
    }

    this.isProcessing = false;
  }

  private logToConsole(log: LogEntry): void {
    const timestamp = this.config.enableTimestamp ? `[${log.timestamp}] ` : '';
    const level = this.getLevelString(log.level);
    const message = `${timestamp}${level}: ${log.message}`;
    
    if (this.config.enableColors) {
      const coloredMessage = this.colorizeMessage(message, log.level);
      console.log(coloredMessage);
    } else {
      console.log(message);
    }

    if (log.data) {
      console.log('Data:', JSON.stringify(log.data, null, 2));
    }

    if (log.stack && this.config.enableStackTrace) {
      console.log('Stack:', log.stack);
    }
  }

  private async logToFile(log: LogEntry): Promise<void> {
    const filename = this.getLogFilename(log.level);
    const filepath = path.join(this.config.logDirectory, filename);
    const logLine = this.formatLogEntry(log) + '\n';

    try {
      await fs.promises.appendFile(filepath, logLine);
      await this.rotateLogFile(filepath);
    } catch (error) {
      console.error('Error writing to log file:', error);
    }
  }

  private async logToDatabase(log: LogEntry): Promise<void> {
    // Implement database logging here
    // This would typically use your ORM (Prisma) to store logs
    try {
      // Example implementation:
      // await prisma.log.create({
      //   data: {
      //     timestamp: new Date(log.timestamp),
      //     level: log.level,
      //     message: log.message,
      //     data: log.data,
      //     userId: log.userId,
      //     sessionId: log.sessionId,
      //     requestId: log.requestId,
      //     ip: log.ip,
      //     userAgent: log.userAgent,
      //     url: log.url,
      //     method: log.method,
      //     statusCode: log.statusCode,
      //     duration: log.duration,
      //     stack: log.stack
      //   }
      // });
    } catch (error) {
      console.error('Error logging to database:', error);
    }
  }

  private getLogFilename(level: LogLevel): string {
    const date = new Date().toISOString().split('T')[0];
    const levelName = this.getLevelString(level).toLowerCase();
    return `${date}-${levelName}.log`;
  }

  private async rotateLogFile(filepath: string): Promise<void> {
    try {
      const stats = await fs.promises.stat(filepath);
      if (stats.size > this.config.maxFileSize) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const rotatedPath = filepath.replace('.log', `-${timestamp}.log`);
        await fs.promises.rename(filepath, rotatedPath);
      }
    } catch (error) {
      // File doesn't exist or other error, ignore
    }
  }

  private formatLogEntry(log: LogEntry): string {
    const entry = {
      timestamp: log.timestamp,
      level: this.getLevelString(log.level),
      message: log.message,
      ...(log.data && { data: log.data }),
      ...(log.userId && { userId: log.userId }),
      ...(log.sessionId && { sessionId: log.sessionId }),
      ...(log.requestId && { requestId: log.requestId }),
      ...(log.ip && { ip: log.ip }),
      ...(log.userAgent && { userAgent: log.userAgent }),
      ...(log.url && { url: log.url }),
      ...(log.method && { method: log.method }),
      ...(log.statusCode && { statusCode: log.statusCode }),
      ...(log.duration && { duration: log.duration }),
      ...(log.stack && { stack: log.stack })
    };

    return JSON.stringify(entry);
  }

  private getLevelString(level: LogLevel): string {
    switch (level) {
      case LogLevel.ERROR: return 'ERROR';
      case LogLevel.WARN: return 'WARN';
      case LogLevel.INFO: return 'INFO';
      case LogLevel.DEBUG: return 'DEBUG';
      case LogLevel.TRACE: return 'TRACE';
      default: return 'UNKNOWN';
    }
  }

  private colorizeMessage(message: string, level: LogLevel): string {
    const colors = {
      [LogLevel.ERROR]: '\x1b[31m', // Red
      [LogLevel.WARN]: '\x1b[33m',  // Yellow
      [LogLevel.INFO]: '\x1b[36m',  // Cyan
      [LogLevel.DEBUG]: '\x1b[35m', // Magenta
      [LogLevel.TRACE]: '\x1b[37m'  // White
    };

    const reset = '\x1b[0m';
    return `${colors[level]}${message}${reset}`;
  }

  private createLogEntry(level: LogLevel, message: string, data?: any, context?: Partial<LogEntry>): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      message,
      data,
      ...context
    };
  }

  private shouldLog(level: LogLevel): boolean {
    return level <= this.config.level;
  }

  private log(level: LogLevel, message: string, data?: any, context?: Partial<LogEntry>): void {
    if (!this.shouldLog(level)) return;

    const logEntry = this.createLogEntry(level, message, data, context);
    this.logQueue.push(logEntry);
  }

  // Public logging methods
  public error(message: string, data?: any, context?: Partial<LogEntry>): void {
    this.log(LogLevel.ERROR, message, data, context);
  }

  public warn(message: string, data?: any, context?: Partial<LogEntry>): void {
    this.log(LogLevel.WARN, message, data, context);
  }

  public info(message: string, data?: any, context?: Partial<LogEntry>): void {
    this.log(LogLevel.INFO, message, data, context);
  }

  public debug(message: string, data?: any, context?: Partial<LogEntry>): void {
    this.log(LogLevel.DEBUG, message, data, context);
  }

  public trace(message: string, data?: any, context?: Partial<LogEntry>): void {
    this.log(LogLevel.TRACE, message, data, context);
  }

  // Request logging
  public logRequest(req: any, res: any, duration: number): void {
    this.info('HTTP Request', {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    }, {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });
  }

  // Error logging with stack trace
  public logError(error: Error, context?: Partial<LogEntry>): void {
    this.error(error.message, {
      name: error.name,
      stack: error.stack
    }, {
      ...context,
      stack: error.stack
    });
  }

  // User activity logging
  public logUserActivity(userId: string, activity: string, data?: any): void {
    this.info(`User Activity: ${activity}`, data, {
      userId,
      message: `User Activity: ${activity}`
    });
  }

  // Security event logging
  public logSecurityEvent(event: string, data?: any, context?: Partial<LogEntry>): void {
    this.warn(`Security Event: ${event}`, data, {
      ...context,
      message: `Security Event: ${event}`
    });
  }

  // Performance logging
  public logPerformance(operation: string, duration: number, data?: any): void {
    this.info(`Performance: ${operation}`, data, {
      message: `Performance: ${operation}`,
      duration
    });
  }

  // Update configuration
  public updateConfig(newConfig: Partial<LoggerConfig>): void {
    this.config = { ...this.config, ...newConfig };
    this.ensureLogDirectory();
  }

  // Get current configuration
  public getConfig(): LoggerConfig {
    return { ...this.config };
  }
}

// Create default logger instance
export const logger = new Logger({
  level: process.env.NODE_ENV === 'production' ? LogLevel.INFO : LogLevel.DEBUG,
  enableConsole: true,
  enableFile: process.env.NODE_ENV === 'production',
  enableDatabase: false,
  logDirectory: './logs',
  enableColors: process.env.NODE_ENV !== 'production'
});

// Create specialized loggers
export const requestLogger = new Logger({
  level: LogLevel.INFO,
  enableConsole: false,
  enableFile: true,
  logDirectory: './logs/requests'
});

export const errorLogger = new Logger({
  level: LogLevel.ERROR,
  enableConsole: true,
  enableFile: true,
  logDirectory: './logs/errors'
});

export const securityLogger = new Logger({
  level: LogLevel.WARN,
  enableConsole: true,
  enableFile: true,
  logDirectory: './logs/security'
});

export const performanceLogger = new Logger({
  level: LogLevel.INFO,
  enableConsole: false,
  enableFile: true,
  logDirectory: './logs/performance'
});

export default logger;
