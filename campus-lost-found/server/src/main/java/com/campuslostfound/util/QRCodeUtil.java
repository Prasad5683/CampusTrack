package com.campuslostfound.util;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.WriterException;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.util.Base64;

/**
 * QR Code Utility - generates QR codes for items
 */
@Component
@Slf4j
public class QRCodeUtil {

    @Value("${app.cors.allowed-origins}")
    private String frontendUrl;

    /**
     * Generate QR code for an item and return as base64 data URL
     */
    public String generateQRCode(String itemType, Long itemId) {
        try {
            String url = frontendUrl.split(",")[0] + "/items/" +
                    itemType.toLowerCase() + "/" + itemId;

            QRCodeWriter qrCodeWriter = new QRCodeWriter();
            BitMatrix bitMatrix = qrCodeWriter.encode(url, BarcodeFormat.QR_CODE, 200, 200);

            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            MatrixToImageWriter.writeToStream(bitMatrix, "PNG", outputStream);

            String base64 = Base64.getEncoder().encodeToString(outputStream.toByteArray());
            return "data:image/png;base64," + base64;
        } catch (WriterException | java.io.IOException e) {
            log.error("Failed to generate QR code: {}", e.getMessage());
            return null;
        }
    }
}
