type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogContext {
  component?: string;
  action?: string;
  userId?: string;
  threadId?: string;
  [key: string]: any;
}

class Logger {
  private isDevelopment = process.env.NODE_ENV === 'development';
  private logLevel: LogLevel = this.isDevelopment ? 'debug' : 'error';

  private log(level: LogLevel, message: string, context?: LogContext, data?: any) {
    if (!this.shouldLog(level)) return;

    const timestamp = new Date().toISOString();
    const prefix = `[${timestamp}] [${level.toUpperCase()}]`;
    
    if (context?.component) {
      const componentInfo = `[${context.component}${context.action ? `::${context.action}` : ''}]`;
      
      if (data) {
        console[level](`${prefix} ${componentInfo} ${message}`, data);
      } else {
        console[level](`${prefix} ${componentInfo} ${message}`);
      }
    } else {
      if (data) {
        console[level](`${prefix} ${message}`, data);
      } else {
        console[level](`${prefix} ${message}`);
      }
    }

    // In production, send to monitoring service
    if (!this.isDevelopment && level === 'error') {
      this.sendToMonitoring(level, message, context, data);
    }
  }

  private shouldLog(level: LogLevel): boolean {
    const levels = ['debug', 'info', 'warn', 'error'];
    return levels.indexOf(level) >= levels.indexOf(this.logLevel);
  }

  private sendToMonitoring(level: LogLevel, message: string, context?: LogContext, data?: any) {
    // TODO: Integrate with monitoring service (Sentry, LogRocket, etc.)
    // For now, just ensure errors are captured
    if (level === 'error' && typeof window !== 'undefined') {
      // Report to browser's error handling
      console.error('[PRODUCTION ERROR]', { message, context, data });
    }
  }

  debug(message: string, context?: LogContext, data?: any) {
    this.log('debug', message, context, data);
  }

  info(message: string, context?: LogContext, data?: any) {
    this.log('info', message, context, data);
  }

  warn(message: string, context?: LogContext, data?: any) {
    this.log('warn', message, context, data);
  }

  error(message: string, context?: LogContext, data?: any) {
    this.log('error', message, context, data);
  }

  // Convenience methods for common patterns
  component(componentName: string) {
    return {
      debug: (message: string, action?: string, data?: any) => 
        this.debug(message, { component: componentName, action }, data),
      info: (message: string, action?: string, data?: any) => 
        this.info(message, { component: componentName, action }, data),
      warn: (message: string, action?: string, data?: any) => 
        this.warn(message, { component: componentName, action }, data),
      error: (message: string, action?: string, data?: any) => 
        this.error(message, { component: componentName, action }, data),
    };
  }
}

export const logger = new Logger();

// Export commonly used component loggers
export const chatLogger = logger.component('Chat');
export const authLogger = logger.component('Auth');
export const apiLogger = logger.component('API');