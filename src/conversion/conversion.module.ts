import { Module } from '@nestjs/common';
import { ConversionController } from './conversion.controller';
import { ConversionService } from './conversion.service';
import { FfmpegService } from './ffmpeg.service';
import { ImageProcessingService } from './image-processing.service';
import { LoggingModule } from '../logging/logging.module';

@Module({
  imports: [LoggingModule],
  controllers: [ConversionController],
  providers: [ConversionService, FfmpegService, ImageProcessingService],
  exports: [ConversionService],
})
export class ConversionModule {}
