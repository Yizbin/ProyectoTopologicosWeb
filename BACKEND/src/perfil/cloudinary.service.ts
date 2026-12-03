import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import { randomUUID } from 'node:crypto';

export interface FotoGuardada {
  publicId: string;
  url: string;
}

@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);

  private options() {
    const cloud_name = process.env.CLOUDINARY_CLOUD_NAME;
    const api_key = process.env.CLOUDINARY_API_KEY;
    const api_secret = process.env.CLOUDINARY_API_SECRET;
    if (!cloud_name || !api_key || !api_secret) {
      throw new ServiceUnavailableException(
        'El almacenamiento de fotos no está configurado.',
      );
    }
    return { cloud_name, api_key, api_secret, secure: true };
  }

  async subir(buffer: Buffer): Promise<FotoGuardada> {
    const credentials = this.options();
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          ...credentials,
          resource_type: 'image',
          public_id: 'casa-norte/perfiles/' + randomUUID(),
          overwrite: false,
          allowed_formats: ['jpg', 'png', 'webp'],
          transformation: [
            { width: 512, height: 512, crop: 'fill', gravity: 'auto' },
          ],
          timeout: 30000,
        },
        (error, result) => {
          if (error || !result?.secure_url || !result.public_id) {
            reject(
              new ServiceUnavailableException(
                'No se pudo guardar la foto. Inténtalo nuevamente.',
              ),
            );
          } else
            resolve({ publicId: result.public_id, url: result.secure_url });
        },
      );
      stream.on('error', () =>
        reject(new ServiceUnavailableException('No se pudo enviar la foto.')),
      );
      stream.end(buffer);
    });
  }

  async eliminar(publicId: string): Promise<void> {
    const options = {
      ...this.options(),
      resource_type: 'image' as const,
      invalidate: true,
      timeout: 30000,
    };
    const result = await cloudinary.uploader.destroy(publicId, options);
    if (!['ok', 'not found'].includes(result.result))
      throw new ServiceUnavailableException('No se pudo eliminar la imagen.');
  }

  // Una limpieza fallida no debe revertir un perfil ya guardado en la BD.
  async limpiar(publicId: string): Promise<void> {
    try {
      await this.eliminar(publicId);
    } catch {
      this.logger.warn(
        'Quedó una imagen de perfil pendiente de limpieza en Cloudinary.',
      );
    }
  }
}
