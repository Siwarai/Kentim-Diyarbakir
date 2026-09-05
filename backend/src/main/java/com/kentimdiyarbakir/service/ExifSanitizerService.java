package com.kentimdiyarbakir.service;

import org.springframework.stereotype.Service;
import javax.imageio.ImageIO;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;

@Service
public class ExifSanitizerService {

    /**
     * Vatandaştan gelen fotoğrafın EXIF metadata'sını (cihaz ID, hassas zaman, GPS etiketleri) 
     * görsel piksellerini sıfırdan re-render ederek tamamen temizler.
     */
    public byte[] sanitizeImage(byte[] originalImageData, String formatName) throws IOException {
        if (originalImageData == null || originalImageData.length == 0) {
            return originalImageData;
        }

        ByteArrayInputStream inputStream = new ByteArrayInputStream(originalImageData);
        BufferedImage originalImage = ImageIO.read(inputStream);

        if (originalImage == null) {
            throw new IllegalArgumentException("Geçersiz görsel formatı veya bozuk dosya.");
        }

        // Temiz yeni bir buffered image oluşturularak pikseller aktarılır (Metadata tamamen silinir)
        int width = originalImage.getWidth();
        int height = originalImage.getHeight();
        int imageType = (formatName.equalsIgnoreCase("png")) ? BufferedImage.TYPE_INT_ARGB : BufferedImage.TYPE_INT_RGB;

        BufferedImage cleanImage = new BufferedImage(width, height, imageType);
        Graphics2D g2d = cleanImage.createGraphics();
        g2d.drawImage(originalImage, 0, 0, null);
        g2d.dispose();

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        String outputFormat = (formatName != null && !formatName.isEmpty()) ? formatName : "jpg";
        ImageIO.write(cleanImage, outputFormat, outputStream);

        return outputStream.toByteArray();
    }
}
