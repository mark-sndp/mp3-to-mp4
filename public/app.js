// MP3 to MP4 Converter Frontend Application
class MP3ToMP4Converter {
    constructor() {
        this.initializeEventListeners();
        this.initializeLogging();
    }

    initializeEventListeners() {
        // Form submission
        document.getElementById('conversionForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleConversion();
        });

        // File input changes
        document.getElementById('mp3File').addEventListener('change', (e) => {
            this.handleFilePreview(e.target, 'audio');
        });

        document.getElementById('coverImage').addEventListener('change', (e) => {
            this.handleFilePreview(e.target, 'image');
        });



        // Modal buttons
        document.getElementById('convertAnotherBtn').addEventListener('click', () => {
            this.resetForm();
        });

        document.getElementById('tryAgainBtn').addEventListener('click', () => {
            this.resetForm();
        });

        // Drag and drop functionality
        this.setupDragAndDrop();
    }

    initializeLogging() {
        this.logContainer = document.getElementById('logMessages');
        this.log('info', 'MP3 to MP4 Converter initialized');
    }

    setupDragAndDrop() {
        const mp3Input = document.getElementById('mp3File');
        const imageInput = document.getElementById('coverImage');

        [mp3Input, imageInput].forEach(input => {
            input.addEventListener('dragover', (e) => {
                e.preventDefault();
                input.classList.add('drag-over');
            });

            input.addEventListener('dragleave', () => {
                input.classList.remove('drag-over');
            });

            input.addEventListener('drop', (e) => {
                e.preventDefault();
                input.classList.remove('drag-over');

                if (e.dataTransfer.files.length > 0) {
                    input.files = e.dataTransfer.files;
                    const fileType = input.id === 'mp3File' ? 'audio' : 'image';
                    this.handleFilePreview(input, fileType);
                }
            });
        });
    }

    handleFilePreview(input, type) {
        const file = input.files[0];
        if (!file) return;

        const previewContainer = document.getElementById('filePreview');

        if (type === 'audio') {
            document.getElementById('audioFileName').textContent = file.name;
            document.getElementById('audioFileSize').textContent = this.formatFileSize(file.size);
            this.log('info', `Audio file selected: ${file.name} (${this.formatFileSize(file.size)})`);
        } else if (type === 'image') {
            document.getElementById('imageFileName').textContent = file.name;
            document.getElementById('imageFileSize').textContent = this.formatFileSize(file.size);

            // Show image preview
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = document.getElementById('imagePreviewImg');
                img.src = e.target.result;
                img.style.display = 'block';
            };
            reader.readAsDataURL(file);

            this.log('info', `Cover image selected: ${file.name} (${this.formatFileSize(file.size)})`);
        }

        previewContainer.style.display = 'block';
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    validateImageAspectRatio(file) {
        return new Promise((resolve) => {
            const img = new Image();
            const url = URL.createObjectURL(file);

            img.onload = () => {
                URL.revokeObjectURL(url);

                const aspectRatio = img.width / img.height;
                const is1to1 = Math.abs(aspectRatio - 1) < 0.05; // 1:1 ratio with tolerance
                const is16to9 = Math.abs(aspectRatio - (16 / 9)) < 0.05; // 16:9 ratio with tolerance

                this.log('debug', `Image dimensions: ${img.width}x${img.height}, aspect ratio: ${aspectRatio.toFixed(2)}:1`);

                if (is1to1) {
                    this.log('info', 'Image aspect ratio: 1:1 (square) - Valid');
                } else if (is16to9) {
                    this.log('info', 'Image aspect ratio: 16:9 (widescreen) - Valid');
                } else {
                    this.log('warn', `Image aspect ratio: ${aspectRatio.toFixed(2)}:1 - Invalid (must be 1:1 or 16:9)`);
                }

                resolve(is1to1 || is16to9);
            };

            img.onerror = () => {
                URL.revokeObjectURL(url);
                this.log('error', 'Failed to load image for aspect ratio validation');
                resolve(false);
            };

            img.src = url;
        });
    }

    async handleConversion() {
        const form = document.getElementById('conversionForm');
        const mp3File = document.getElementById('mp3File').files[0];
        const coverImage = document.getElementById('coverImage').files[0];

        if (!mp3File) {
            this.log('error', 'No MP3 file selected');
            this.showError('Please select an MP3 file');
            return;
        }

        // Validate file types
        if (!mp3File.type.includes('audio')) {
            this.log('error', `Invalid audio file type: ${mp3File.type}`);
            this.showError('Please select a valid audio file');
            return;
        }

        if (coverImage && !coverImage.type.includes('image')) {
            this.log('error', `Invalid image file type: ${coverImage.type}`);
            this.showError('Please select a valid image file');
            return;
        }

        // Validate image aspect ratio if cover image is provided
        if (coverImage) {
            const aspectRatioValid = await this.validateImageAspectRatio(coverImage);
            if (!aspectRatioValid) {
                this.log('error', 'Invalid image aspect ratio');
                this.showError('Cover image must have a 1:1 (square) or 16:9 (widescreen) aspect ratio');
                return;
            }
        }

        // Validate file sizes (50MB limit)
        const maxSize = 50 * 1024 * 1024; // 50MB
        if (mp3File.size > maxSize) {
            this.log('error', `Audio file too large: ${this.formatFileSize(mp3File.size)}`);
            this.showError(`Audio file is too large. Maximum size is ${this.formatFileSize(maxSize)}`);
            return;
        }

        if (coverImage && coverImage.size > maxSize) {
            this.log('error', `Image file too large: ${this.formatFileSize(coverImage.size)}`);
            this.showError(`Image file is too large. Maximum size is ${this.formatFileSize(maxSize)}`);
            return;
        }

        const formData = new FormData();
        formData.append('mp3File', mp3File);
        if (coverImage) {
            formData.append('coverImage', coverImage);
        }

        try {
            this.log('info', 'Starting conversion process...');
            this.log('debug', `Audio file: ${mp3File.name}`);
            if (coverImage) {
                this.log('debug', `Cover image: ${coverImage.name}`);
            } else {
                this.log('debug', 'Using default cover image');
            }

            const response = await fetch('/api/conversion/convert', {
                method: 'POST',
                body: formData,
            });

            const result = await response.json();

            if (result.success) {
                this.log('info', 'Conversion completed successfully!');
                this.log('info', `Output file: ${result.outputFile}`);
                this.log('info', `Processing time: ${result.duration}ms`);
                this.showSuccess(result);
            } else {
                this.log('error', `Conversion failed: ${result.message}`);
                this.showError(result.message || 'Conversion failed');
            }
        } catch (error) {
            this.log('error', `Network error: ${error.message}`);
            this.showError(`Network error: ${error.message}`);
        } finally {
            // Conversion completed
        }
    }
    
    showSuccess(result) {
        document.getElementById('outputFileName').textContent = result.outputFile;
        document.getElementById('processingTime').textContent = `${(result.duration / 1000).toFixed(2)} seconds`;

        const successModal = new bootstrap.Modal(document.getElementById('successModal'));
        successModal.show();
    }

    showError(message) {
        document.getElementById('errorMessage').textContent = message;
        const errorModal = new bootstrap.Modal(document.getElementById('errorModal'));
        errorModal.show();
    }

    resetForm() {
        // Hide modals
        const successModal = bootstrap.Modal.getInstance(document.getElementById('successModal'));
        const errorModal = bootstrap.Modal.getInstance(document.getElementById('errorModal'));

        if (successModal) successModal.hide();
        if (errorModal) errorModal.hide();

        // Reset form
        document.getElementById('conversionForm').reset();
        document.getElementById('filePreview').style.display = 'none';
        document.getElementById('imagePreviewImg').style.display = 'none';

        // Clear logs
        if (this.logContainer) {
            this.logContainer.innerHTML = '';
            document.getElementById('logCard').style.display = 'none';
        }

        this.log('info', 'Form reset, ready for new conversion');
    }

    log(level, message, meta = {}) {
        const timestamp = new Date().toLocaleTimeString();

        // Create log entry for display
        const logEntry = document.createElement('div');
        logEntry.className = 'log-entry';

        const levelSpan = document.createElement('span');
        levelSpan.className = `log-level ${level}`;
        levelSpan.textContent = level.toUpperCase();

        const timestampSpan = document.createElement('span');
        timestampSpan.className = 'log-timestamp';
        timestampSpan.textContent = `[${timestamp}]`;

        const messageSpan = document.createElement('span');
        messageSpan.textContent = message;

        logEntry.appendChild(timestampSpan);
        logEntry.appendChild(document.createTextNode(' '));
        logEntry.appendChild(levelSpan);
        logEntry.appendChild(document.createTextNode(' '));
        logEntry.appendChild(messageSpan);

        if (Object.keys(meta).length > 0) {
            const metaSpan = document.createElement('span');
            metaSpan.className = 'text-muted';
            metaSpan.textContent = ` ${JSON.stringify(meta)}`;
            logEntry.appendChild(metaSpan);
        }

        // Show log card if hidden and append log entry
        if (this.logContainer) {
            document.getElementById('logCard').style.display = 'block';
            this.logContainer.appendChild(logEntry);
            this.logContainer.scrollTop = this.logContainer.scrollHeight;
        }

        // Also log to browser console
        const logMessage = `[${timestamp}] ${level.toUpperCase()}: ${message}`;
        if (console[level]) {
            console[level](logMessage, meta);
        } else {
            console.log(logMessage, meta);
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new MP3ToMP4Converter();
});
