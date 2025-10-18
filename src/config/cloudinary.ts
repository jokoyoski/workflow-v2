// Cloudinary Configuration
// To enable image uploads, you need to:
// 1. Create a Cloudinary account at https://cloudinary.com
// 2. Get your cloud_name from the dashboard
// 3. Set up an upload preset:
//    - Go to Settings > Upload in your Cloudinary dashboard
//    - Create a new upload preset
//    - Set it to "Unsigned" for easier setup
//    - Note the preset name

export const CLOUDINARY_CONFIG = {
  // Replace with your actual Cloudinary cloud name
  CLOUD_NAME: 'jokoyoski', // Based on the URL structure you provided
  
  // Replace with your upload preset name
  // You can create this in your Cloudinary dashboard under Settings > Upload
  UPLOAD_PRESET: 'jokoyoski', // Change this to your actual preset name
  
  // API endpoint
  UPLOAD_URL: 'https://api.cloudinary.com/v1_1/jokoyoski/image/upload'
}

// Instructions for setup:
// 1. Go to https://cloudinary.com and sign in
// 2. Copy your "Cloud name" from the dashboard
// 3. Go to Settings > Upload
// 4. Click "Add upload preset"
// 5. Set:
//    - Preset name: "profile_images" (or any name you prefer)
//    - Signing Mode: "Unsigned"
//    - Folder: "users" (optional)
//    - Access Mode: "Public"
// 6. Save the preset
// 7. Update UPLOAD_PRESET above with your preset name

export default CLOUDINARY_CONFIG 