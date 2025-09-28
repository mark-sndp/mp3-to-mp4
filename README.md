# MP3 to MP4 Converter

A comprehensive Node.js application built with NestJS for converting MP3 audio to MP4 videos with optional cover art. Open your browser and navigate to `http://localhost:3002`. Features a modern Bootstrap frontend and robust backend with FFmpeg integration.

## 🎵 Features

- **MP3 to MP4 Conversion**: Convert audio files to video format using FFmpeg
- **Cover Art Support**: Optional image upload with strict aspect ratio validation
- **Default Cover Art**: Automatically generated music icon for files without custom images
- **Strict Aspect Ratio Validation**: Only accepts 1:1 (square) or 16:9 (widescreen) images
- **Real-time Logging**: Live conversion logs displayed on screen and in console
- **File Validation**: Comprehensive file type and size validation
- **Modern UI**: Clean, responsive Bootstrap 5 interface with drag-and-drop support
- **Success/Failure Modals**: User-friendly notifications for conversion results

## 🛠️ Technology Stack

### Backend
- **NestJS**: Modern Node.js framework with TypeScript
- **FFmpeg**: Media processing engine for audio/video conversion
- **Sharp**: High-performance image processing
- **Multer**: File upload handling middleware
- **Winston**: Comprehensive logging system
- **Class Validator**: Input validation and sanitization

### Frontend
- **HTML5**: Modern semantic markup
- **CSS3**: Custom styling with CSS Grid and Flexbox
- **Bootstrap 5**: Responsive UI framework
- **Vanilla JavaScript**: No framework dependencies
- **Font Awesome**: Icon library

## 📋 Prerequisites

Before running this application, ensure you have the following installed:

1. **Node.js** (v18.17.0 or higher)
2. **npm** (v9.0.0 or higher)
3. **FFmpeg** - Required for audio/video processing
   - **Windows**: Download from [https://ffmpeg.org/download.html](https://ffmpeg.org/download.html)
   - **macOS**: `brew install ffmpeg`
   - **Linux**: `sudo apt install ffmpeg` (Ubuntu/Debian) or `sudo yum install ffmpeg` (RHEL/CentOS)

### Installing FFmpeg on Windows

1. Download FFmpeg from the official website
2. Extract the archive to `C:\\ffmpeg`
3. Add `C:\\ffmpeg\\bin` to your system PATH environment variable
4. Restart your terminal and verify installation: `ffmpeg -version`

## 🚀 Installation & Setup

1. **Clone or download the project**:
   ```bash
   git clone <repository-url>
   cd mp3-to-mp4-converter
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` file as needed:
   ```env
   NODE_ENV=development
   PORT=3002
   LOG_LEVEL=info
   MAX_FILE_SIZE=52428800  # 50MB
   FFMPEG_PATH=ffmpeg
   FFPROBE_PATH=ffprobe
   ```

4. **Verify FFmpeg installation**:
   ```bash
   ffmpeg -version
   ```

## 🎯 Usage

### Starting the Application

1. **Development mode** (with hot reload):
   ```bash
   npm run start:dev
   ```

2. **Production mode**:
   ```bash
   npm run build
   npm run start:prod
   ```

3. **Debug mode**:
   ```bash
   npm run start:debug
   ```

### Using the Web Interface

1. Open your browser and navigate to `http://localhost:3002`
2. Upload an MP3 or other audio file (required)
3. Optionally upload a cover art image with 1:1 or 16:9 aspect ratio (JPG, PNG, etc.)
4. Click "Convert to MP4" to start the conversion
5. Monitor the real-time conversion logs
6. Receive immediate success/error notification via modal
7. Download the converted MP4 from the `output` folder

### API Endpoints

#### POST `/api/conversion/convert`

Convert MP3 to MP4 with optional cover art.

**Request:**
- `Content-Type: multipart/form-data`
- `mp3File`: Audio file (required)
- `coverImage`: Image file (optional)

**Response:**
```json
{
  "success": true,
  "message": "Conversion completed successfully",
  "outputFile": "converted-2024-01-15T10-30-45-123Z.mp4",
  "duration": 15420
}
```

## 📁 Project Structure

```
mp3-to-mp4-converter/
├── src/                          # Backend source code
│   ├── conversion/              # Conversion module
│   │   ├── conversion.controller.ts
│   │   ├── conversion.service.ts
│   │   ├── conversion.module.ts
│   │   ├── ffmpeg.service.ts
│   │   └── image-processing.service.ts
│   ├── logging/                 # Logging module
│   │   ├── logging.module.ts
│   │   └── custom-logger.service.ts
│   ├── app.module.ts           # Main application module
│   └── main.ts                 # Application entry point
├── public/                      # Frontend files
│   ├── index.html              # Main HTML page
│   ├── styles.css              # Custom CSS styles
│   └── app.js                  # Frontend JavaScript
├── uploads/                     # Temporary upload directory
├── output/                      # Converted MP4 files
├── logs/                        # Application logs
├── package.json                # Dependencies and scripts
├── tsconfig.json              # TypeScript configuration
├── nest-cli.json              # NestJS CLI configuration
└── README.md                  # This file
```

## ⚙️ Configuration

### Logging

The application provides comprehensive logging:
- **On-screen logs**: Real-time conversion logs displayed in the web interface
- **Console logs**: Detailed logs available in browser developer console
- **Server logs**: Backend logs stored in `logs/` directory with multiple levels
- **Log levels**: `error`, `warn`, `info`, `debug`, `verbose` (configurable via LOG_LEVEL)

### File Upload Limits

- **Maximum file size**: 50MB (configurable via `MAX_FILE_SIZE`)
- **Supported audio formats**: MP3, WAV, FLAC, AAC, OGG, and others supported by FFmpeg
- **Supported image formats**: JPG, PNG, GIF, BMP, WebP, and others supported by Sharp

### Image Processing

- **Strict aspect ratios**: Only accepts 1:1 (square) and 16:9 (widescreen) images
- **Validation**: Non-conforming images are rejected with clear error messages
- **Default cover**: Generated music note icon on black background when no image is provided
- **Client-side validation**: Immediate feedback for invalid aspect ratios before upload

## 🐛 Troubleshooting

### Common Issues

1. **FFmpeg not found**:
   - Ensure FFmpeg is installed and available in PATH
   - Check the `FFMPEG_PATH` environment variable
   - Verify installation: `ffmpeg -version`

2. **Large file uploads failing**:
   - Check the `MAX_FILE_SIZE` environment variable
   - Ensure sufficient disk space in `uploads/` directory

3. **Conversion errors**:
   - Check log files in the `logs/` directory
   - Verify input file is not corrupted
   - Ensure sufficient disk space in `output/` directory

4. **Frontend not loading**:
   - Verify the application is running on the correct port
   - Check browser console for JavaScript errors
   - Ensure static files are being served correctly

### Log Files

Application logs are stored in the `logs/` directory:
- `application-YYYY-MM-DD.log`: All application logs
- `error-YYYY-MM-DD.log`: Error logs only

## 🧪 Testing

```bash
# Run unit tests
npm run test

# Run tests with coverage
npm run test:cov

# Run tests in watch mode
npm run test:watch

# Run end-to-end tests
npm run test:e2e
```

## 🏗️ Building for Production

```bash
# Build the application
npm run build

# Start in production mode
npm run start:prod
```

## 📝 Scripts

- `npm run build`: Build the application
- `npm run start`: Start the application
- `npm run start:dev`: Start in development mode with hot reload
- `npm run start:debug`: Start in debug mode
- `npm run start:prod`: Start in production mode
- `npm run lint`: Run ESLint
- `npm run format`: Format code with Prettier
- `npm run test`: Run unit tests
- `npm run test:e2e`: Run end-to-end tests

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [NestJS](https://nestjs.com/) - Progressive Node.js framework
- [FFmpeg](https://ffmpeg.org/) - Complete multimedia solution
- [Sharp](https://sharp.pixelplumbing.com/) - High performance image processing
- [Bootstrap](https://getbootstrap.com/) - CSS framework
- [Winston](https://github.com/winstonjs/winston) - Logging library

---

