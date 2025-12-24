import { getDataSyncService } from './DataSyncService';

export interface ScheduledTask {
  id: string;
  name: string;
  cronExpression: string;
  handler: () => Promise<void>;
  isActive: boolean;
  lastRun: Date | null;
  nextRun: Date | null;
  runCount: number;
  errorCount: number;
}

export class SchedulerService {
  private tasks: Map<string, ScheduledTask> = new Map();
  private intervals: Map<string, NodeJS.Timeout> = new Map();
  private dataSyncService = getDataSyncService();

  constructor() {
    this.initializeDefaultTasks();
  }

  /**
   * Initialize default synchronization tasks
   */
  private initializeDefaultTasks(): void {
    // Traffic data sync - every 5 minutes
    this.addTask({
      id: 'traffic-sync',
      name: 'Traffic Data Synchronization',
      cronExpression: '*/5 * * * *', // Every 5 minutes
      handler: async () => {
        await this.dataSyncService.syncTrafficData();
      },
      isActive: true,
      lastRun: null,
      nextRun: null,
      runCount: 0,
      errorCount: 0
    });

    // Seasonal content sync - every 24 hours at 2 AM
    this.addTask({
      id: 'seasonal-sync',
      name: 'Seasonal Content Synchronization',
      cronExpression: '0 2 * * *', // Daily at 2 AM
      handler: async () => {
        await this.dataSyncService.syncSeasonalContent();
      },
      isActive: true,
      lastRun: null,
      nextRun: null,
      runCount: 0,
      errorCount: 0
    });

    // Festival calendar sync - every 12 hours
    this.addTask({
      id: 'festival-sync',
      name: 'Festival Calendar Synchronization',
      cronExpression: '0 */12 * * *', // Every 12 hours
      handler: async () => {
        await this.dataSyncService.syncFestivalCalendar();
      },
      isActive: true,
      lastRun: null,
      nextRun: null,
      runCount: 0,
      errorCount: 0
    });

    // Cache cleanup - daily at 3 AM
    this.addTask({
      id: 'cache-cleanup',
      name: 'Cache Cleanup',
      cronExpression: '0 3 * * *', // Daily at 3 AM
      handler: async () => {
        await this.performCacheCleanup();
      },
      isActive: true,
      lastRun: null,
      nextRun: null,
      runCount: 0,
      errorCount: 0
    });

    // Health check - every hour
    this.addTask({
      id: 'health-check',
      name: 'System Health Check',
      cronExpression: '0 * * * *', // Every hour
      handler: async () => {
        await this.performHealthCheck();
      },
      isActive: true,
      lastRun: null,
      nextRun: null,
      runCount: 0,
      errorCount: 0
    });
  }

  /**
   * Add a new scheduled task
   */
  addTask(task: ScheduledTask): void {
    this.tasks.set(task.id, task);
    if (task.isActive) {
      this.scheduleTask(task);
    }
    console.log(`📅 Added scheduled task: ${task.name}`);
  }

  /**
   * Remove a scheduled task
   */
  removeTask(taskId: string): boolean {
    const task = this.tasks.get(taskId);
    if (!task) {
      return false;
    }

    this.unscheduleTask(taskId);
    this.tasks.delete(taskId);
    console.log(`🗑️ Removed scheduled task: ${task.name}`);
    return true;
  }

  /**
   * Start a specific task
   */
  startTask(taskId: string): boolean {
    const task = this.tasks.get(taskId);
    if (!task) {
      return false;
    }

    task.isActive = true;
    this.scheduleTask(task);
    console.log(`▶️ Started task: ${task.name}`);
    return true;
  }

  /**
   * Stop a specific task
   */
  stopTask(taskId: string): boolean {
    const task = this.tasks.get(taskId);
    if (!task) {
      return false;
    }

    task.isActive = false;
    this.unscheduleTask(taskId);
    console.log(`⏹️ Stopped task: ${task.name}`);
    return true;
  }

  /**
   * Start all scheduled tasks
   */
  startAll(): void {
    console.log('🚀 Starting all scheduled tasks...');
    
    for (const task of this.tasks.values()) {
      if (task.isActive) {
        this.scheduleTask(task);
      }
    }

    console.log(`✅ Started ${this.getActiveTaskCount()} scheduled tasks`);
  }

  /**
   * Stop all scheduled tasks
   */
  stopAll(): void {
    console.log('🛑 Stopping all scheduled tasks...');
    
    for (const taskId of this.tasks.keys()) {
      this.unscheduleTask(taskId);
    }

    console.log('✅ All scheduled tasks stopped');
  }

  /**
   * Run a task immediately
   */
  async runTaskNow(taskId: string): Promise<boolean> {
    const task = this.tasks.get(taskId);
    if (!task) {
      return false;
    }

    console.log(`🏃 Running task immediately: ${task.name}`);
    
    try {
      await this.executeTask(task);
      return true;
    } catch (error) {
      console.error(`❌ Failed to run task ${task.name}:`, error);
      return false;
    }
  }

  /**
   * Get all tasks status
   */
  getTasksStatus(): ScheduledTask[] {
    return Array.from(this.tasks.values());
  }

  /**
   * Get specific task status
   */
  getTaskStatus(taskId: string): ScheduledTask | null {
    return this.tasks.get(taskId) || null;
  }

  /**
   * Update task configuration
   */
  updateTask(taskId: string, updates: Partial<ScheduledTask>): boolean {
    const task = this.tasks.get(taskId);
    if (!task) {
      return false;
    }

    // Stop current scheduling
    this.unscheduleTask(taskId);

    // Update task
    Object.assign(task, updates);

    // Restart if active
    if (task.isActive) {
      this.scheduleTask(task);
    }

    console.log(`🔧 Updated task: ${task.name}`);
    return true;
  }

  /**
   * Schedule a task based on its cron expression
   */
  private scheduleTask(task: ScheduledTask): void {
    // Convert cron expression to interval (simplified implementation)
    const intervalMs = this.cronToInterval(task.cronExpression);
    
    if (intervalMs > 0) {
      const interval = setInterval(async () => {
        await this.executeTask(task);
      }, intervalMs);

      this.intervals.set(task.id, interval);
      task.nextRun = new Date(Date.now() + intervalMs);
    }
  }

  /**
   * Unschedule a task
   */
  private unscheduleTask(taskId: string): void {
    const interval = this.intervals.get(taskId);
    if (interval) {
      clearInterval(interval);
      this.intervals.delete(taskId);
    }

    const task = this.tasks.get(taskId);
    if (task) {
      task.nextRun = null;
    }
  }

  /**
   * Execute a task with error handling
   */
  private async executeTask(task: ScheduledTask): Promise<void> {
    const startTime = Date.now();
    
    try {
      console.log(`🔄 Executing task: ${task.name}`);
      
      await task.handler();
      
      task.lastRun = new Date();
      task.runCount++;
      
      const duration = Date.now() - startTime;
      console.log(`✅ Task completed: ${task.name} (${duration}ms)`);
      
    } catch (error) {
      task.errorCount++;
      console.error(`❌ Task failed: ${task.name}`, error);
      
      // If task fails too many times, disable it
      if (task.errorCount >= 5) {
        console.warn(`⚠️ Disabling task ${task.name} due to repeated failures`);
        task.isActive = false;
        this.unscheduleTask(task.id);
      }
    }
  }

  /**
   * Convert simplified cron expression to interval in milliseconds
   */
  private cronToInterval(cronExpression: string): number {
    // Simplified cron parser - in production, use a proper cron library
    const parts = cronExpression.split(' ');
    
    if (parts.length !== 5) {
      console.warn(`Invalid cron expression: ${cronExpression}`);
      return 0;
    }

    // Handle common patterns
    if (cronExpression === '*/5 * * * *') {
      return 5 * 60 * 1000; // 5 minutes
    }
    
    if (cronExpression === '0 */12 * * *') {
      return 12 * 60 * 60 * 1000; // 12 hours
    }
    
    if (cronExpression === '0 2 * * *') {
      return 24 * 60 * 60 * 1000; // 24 hours (daily at 2 AM)
    }
    
    if (cronExpression === '0 3 * * *') {
      return 24 * 60 * 60 * 1000; // 24 hours (daily at 3 AM)
    }
    
    if (cronExpression === '0 * * * *') {
      return 60 * 60 * 1000; // 1 hour
    }

    // Default to 1 hour for unrecognized patterns
    console.warn(`Unrecognized cron pattern: ${cronExpression}, defaulting to 1 hour`);
    return 60 * 60 * 1000;
  }

  /**
   * Perform cache cleanup
   */
  private async performCacheCleanup(): Promise<void> {
    console.log('🧹 Performing cache cleanup...');
    
    try {
      // Get cache service directly
      const { getCacheService } = await import('../CacheService');
      const cacheService = getCacheService();
      
      // Get cache statistics before cleanup
      const statsBefore = await cacheService.getStats();
      
      // Clear expired sync data
      await cacheService.clearByPrefix('sync:traffic');
      await cacheService.clearByPrefix('sync:weather');
      
      // Get cache statistics after cleanup
      const statsAfter = await cacheService.getStats();
      
      console.log(`✅ Cache cleanup completed. Keys: ${statsBefore.totalKeys} → ${statsAfter.totalKeys}`);
      
    } catch (error) {
      console.error('❌ Cache cleanup failed:', error);
      throw error;
    }
  }

  /**
   * Perform system health check
   */
  private async performHealthCheck(): Promise<void> {
    console.log('🏥 Performing system health check...');
    
    try {
      const syncStatus = this.dataSyncService.getSyncStatus();
      const activeTaskCount = this.getActiveTaskCount();
      const totalTaskCount = this.tasks.size;
      
      // Check for tasks with high error rates
      const problematicTasks = Array.from(this.tasks.values())
        .filter(task => task.errorCount > 3 && task.runCount > 0)
        .map(task => ({
          name: task.name,
          errorRate: (task.errorCount / task.runCount * 100).toFixed(1)
        }));

      const healthReport: {
        timestamp: string;
        syncStatus: any;
        scheduler: {
          activeTasks: number;
          totalTasks: number;
          problematicTasks: any[];
        };
        recommendations: string[];
      } = {
        timestamp: new Date().toISOString(),
        syncStatus,
        scheduler: {
          activeTasks: activeTaskCount,
          totalTasks: totalTaskCount,
          problematicTasks
        },
        recommendations: []
      };

      // Add recommendations based on health check
      if (problematicTasks.length > 0) {
        healthReport.recommendations.push('Review and fix tasks with high error rates');
      }

      if (!syncStatus.isTrafficSyncActive) {
        healthReport.recommendations.push('Traffic synchronization is not active');
      }

      console.log(`✅ Health check completed. Active tasks: ${activeTaskCount}/${totalTaskCount}`);
      
      if (problematicTasks.length > 0) {
        console.warn(`⚠️ Found ${problematicTasks.length} problematic tasks`);
      }
      
    } catch (error) {
      console.error('❌ Health check failed:', error);
      throw error;
    }
  }

  /**
   * Get count of active tasks
   */
  private getActiveTaskCount(): number {
    return Array.from(this.tasks.values()).filter(task => task.isActive).length;
  }

  /**
   * Get scheduler statistics
   */
  getSchedulerStats(): {
    totalTasks: number;
    activeTasks: number;
    totalRuns: number;
    totalErrors: number;
    uptime: string;
  } {
    const tasks = Array.from(this.tasks.values());
    
    return {
      totalTasks: tasks.length,
      activeTasks: tasks.filter(t => t.isActive).length,
      totalRuns: tasks.reduce((sum, t) => sum + t.runCount, 0),
      totalErrors: tasks.reduce((sum, t) => sum + t.errorCount, 0),
      uptime: process.uptime().toString()
    };
  }
}

// Singleton instance
let schedulerServiceInstance: SchedulerService | null = null;

export const getSchedulerService = (): SchedulerService => {
  if (!schedulerServiceInstance) {
    schedulerServiceInstance = new SchedulerService();
  }
  return schedulerServiceInstance;
};