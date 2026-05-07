import { Router } from 'express';
import { isAuthenticated } from '../middlewares/auth.middleware';
import uploadMedia from '../middlewares/multer.middleware';
import { createPost } from '../controllers/post.controller';

const router = Router();

// [
//   {
//     fieldname: 'media',
//     originalname: 'women-1.jpg',
//     encoding: '7bit',
//     mimetype: 'image/jpeg',
//     destination: './public/temp/',
//     filename: '1772342694610_132960523.jpg',
//     path: 'public\\temp\\1772342694610_132960523.jpg',
//     size: 13717
//   },
//   {
//     fieldname: 'media',
//     originalname: 'illustration-anime-character-rain.jpg',
//     encoding: '7bit',
//     mimetype: 'image/jpeg',
//     destination: './public/temp/',
//     filename: '1772342694615_572559964.jpg',
//     path: 'public\\temp\\1772342694615_572559964.jpg',
//     size: 8387257
//   },
//   {x
//     fieldname: 'media',
//     originalname: 'cyberpunk-anime-character-with-glowing-red-eyes-gloomy-eerie-vibes-anime-wallpaper_423236-19743.avif',
//     encoding: '7bit',
//     mimetype: 'image/avif',
//     destination: './public/temp/',
//     filename: '1772342694720_819394276.avif',
//     path: 'public\\temp\\1772342694720_819394276.avif',
//     size: 32492
//   }
// ]


router.route('/posts').post(isAuthenticated,uploadMedia.array('media',5),createPost)


export default router;