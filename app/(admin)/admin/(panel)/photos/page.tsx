import { getGallery, getImages } from '@/lib/data';
import PhotosEditor from '@/components/admin/PhotosEditor';

export default async function PhotosPage() {
  const [images, gallery] = await Promise.all([getImages(), getGallery()]);
  return <PhotosEditor images={images} gallery={gallery.filter((g) => g.id > 0)} />;
}
