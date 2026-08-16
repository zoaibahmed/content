import path from 'path';
import fs from 'fs';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export class BrollGeneratorService {
  /**
   * Generates or ensures high quality 9:16 motion graphic B-roll assets exist
   */
  static async getBrollVideo(
    type: 'FINANCE' | 'TECH' | 'GENERAL',
    width: number = 1080,
    height: number = 1920,
    duration: number = 4
  ): Promise<string> {
    const brollDir = path.join(process.cwd(), 'public', 'assets', 'broll');
    fs.mkdirSync(brollDir, { recursive: true });

    const fileName = `broll_${type.toLowerCase()}_${width}x${height}.mp4`;
    const targetPath = path.join(brollDir, fileName);
    const posixPath = targetPath.replace(/\\/g, '/');

    // If file already exists and has valid size, return it
    if (fs.existsSync(targetPath) && fs.statSync(targetPath).size > 10000) {
      return `/assets/broll/${fileName}`;
    }

    try {
      let ffmpegCmd: string;

      if (type === 'FINANCE') {
        // Finance: Dark gradient background + candlestick chart visual + percentage ticker
        ffmpegCmd = [
          'ffmpeg -y',
          `-f lavfi -i color=c=0x060d17:size=${width}x${height}:duration=${duration}:rate=30`,
          `-filter_complex "`,
          `drawgrid=width=120:height=120:thickness=1:color=0x1e293b@0.4,`,
          // Upward trend line / green glow
          `drawbox=x=160:y=1100:w=140:h=380:color=0x22c55e@0.9:t=fill,`,
          `drawbox=x=360:y=850:w=140:h=460:color=0x22c55e@0.9:t=fill,`,
          `drawbox=x=560:y=950:w=140:h=320:color=0xef4444@0.9:t=fill,`,
          `drawbox=x=760:y=620:w=140:h=640:color=0x22c55e@0.9:t=fill,`,
          // Metric Pill Top
          `drawbox=x=120:y=340:w=${width - 240}:h=160:color=0x0f172a@0.9:t=fill,`,
          `drawtext=text='PROFIT MARGIN':fontcolor=0x94a3b8:fontsize=36:x=(w-text_w)/2:y=370:fontfile='C\\:/Windows/Fonts/arialbd.ttf',`,
          `drawtext=text='+328.4% GAIN':fontcolor=0x22c55e:fontsize=64:x=(w-text_w)/2:y=420:fontfile='C\\:/Windows/Fonts/arialbd.ttf',`,
          // Badge
          `drawtext=text='MARKET BREAKDOWN':fontcolor=0xffffff:fontsize=30:x=(w-text_w)/2:y=1600:fontfile='C\\:/Windows/Fonts/arialbd.ttf'`,
          `"`,
          `-c:v libx264 -preset ultrafast -crf 22 -pix_fmt yuv420p "${posixPath}"`,
        ].join(' ');
      } else if (type === 'TECH') {
        // Tech: Dark cyber gradient + AI workflow node graphic
        ffmpegCmd = [
          'ffmpeg -y',
          `-f lavfi -i color=c=0x09090b:size=${width}x${height}:duration=${duration}:rate=30`,
          `-filter_complex "`,
          `drawgrid=width=100:height=100:thickness=1:color=0x27272a@0.4,`,
          // AI Nodes
          `drawbox=x=140:y=600:w=${width - 280}:h=200:color=0x18181b@0.9:t=fill,`,
          `drawtext=text='NEURAL CORE AUTOMATION':fontcolor=0x38bdf8:fontsize=40:x=(w-text_w)/2:y=670:fontfile='C\\:/Windows/Fonts/arialbd.ttf',`,
          `drawbox=x=140:y=900:w=${width - 280}:h=200:color=0x18181b@0.9:t=fill,`,
          `drawtext=text='AI PIPELINE DEPLOYED':fontcolor=0xa855f7:fontsize=40:x=(w-text_w)/2:y=970:fontfile='C\\:/Windows/Fonts/arialbd.ttf',`,
          // Status Pill
          `drawbox=x=200:y=1300:w=${width - 400}:h=120:color=0x22c55e@0.2:t=fill,`,
          `drawtext=text='STATUS: ACTIVE 10X SPEED':fontcolor=0x4ade80:fontsize=34:x=(w-text_w)/2:y=1345:fontfile='C\\:/Windows/Fonts/arialbd.ttf'`,
          `"`,
          `-c:v libx264 -preset ultrafast -crf 22 -pix_fmt yuv420p "${posixPath}"`,
        ].join(' ');
      } else {
        // General High-Impact Motion Graphic
        ffmpegCmd = [
          'ffmpeg -y',
          `-f lavfi -i color=c=0x0f172a:size=${width}x${height}:duration=${duration}:rate=30`,
          `-filter_complex "`,
          `drawgrid=width=140:height=140:thickness=1:color=0x334155@0.5,`,
          `drawbox=x=120:y=700:w=${width - 240}:h=240:color=0x1e293b@0.9:t=fill,`,
          `drawtext=text='STEP-BY-STEP BREAKDOWN':fontcolor=0x38bdf8:fontsize=44:x=(w-text_w)/2:y=790:fontfile='C\\:/Windows/Fonts/arialbd.ttf'`,
          `"`,
          `-c:v libx264 -preset ultrafast -crf 22 -pix_fmt yuv420p "${posixPath}"`,
        ].join(' ');
      }

      await execAsync(ffmpegCmd, { timeout: 30000 });
      return `/assets/broll/${fileName}`;
    } catch (e: any) {
      console.warn('[BrollGenerator] Failed to generate B-roll MP4:', e.message);
      return '';
    }
  }
}
