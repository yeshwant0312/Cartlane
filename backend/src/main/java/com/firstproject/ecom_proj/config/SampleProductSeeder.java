package com.firstproject.ecom_proj.config;

import com.firstproject.ecom_proj.model.Product;
import com.firstproject.ecom_proj.repo.ProductRepo;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.math.BigDecimal;
import java.sql.Date;
import java.time.LocalDate;
import java.util.List;

@Component
public class SampleProductSeeder implements CommandLineRunner {

    private final ProductRepo productRepo;

    public SampleProductSeeder(ProductRepo productRepo) {
        this.productRepo = productRepo;
    }

    @Override
    public void run(String... args) throws IOException {
        if (productRepo.count() > 0) {
            return;
        }

        productRepo.saveAll(List.of(
                createProduct("iPhone Smartphone", "Apple", "Mobile",
                        "A bright smartphone with a vivid display and all-day battery life.",
                        "44999.00", LocalDate.of(2025, 3, 15), 32, "iphone-smartphone.jpg"),
                createProduct("IdeaPad Slim 5", "Lenovo", "Laptop",
                        "A lightweight everyday laptop with a crisp display and responsive performance.",
                        "68990.00", LocalDate.of(2025, 1, 20), 14, "ideapad-slim-5.jpg"),
                createProduct("WH-CH720N Wireless Headphones", "Sony", "Headphone",
                        "Comfortable over-ear wireless headphones with noise cancelling and clear sound.",
                        "12990.00", LocalDate.of(2024, 2, 1), 28, "sony-headphones.jpg"),
                createProduct("Flip 6 Portable Speaker", "JBL", "Electronics",
                        "A compact, water-resistant Bluetooth speaker made for music on the move.",
                        "14999.00", LocalDate.of(2024, 5, 10), 19, "jbl-speaker.jpg"),
                createProduct("Alpha Mirrorless Camera", "Sony", "Electronics",
                        "A compact mirrorless camera for sharp stills, travel photography, and video.",
                        "82995.00", LocalDate.of(2024, 3, 5), 8, "sony-alpha-camera.jpg"),
                createProduct("Free Running Shoes", "Nike", "Fashion",
                        "Lightweight everyday running shoes with a breathable upper and cushioned sole.",
                        "5499.00", LocalDate.of(2024, 6, 12), 40, "nike-running-shoes.jpg"),
                createProduct("Classic Creative Bricks Set", "LEGO", "Toys",
                        "A colorful building-brick set for open-ended designs and creative play.",
                        "3299.00", LocalDate.of(2024, 8, 1), 25, "creative-bricks.jpg"),
                createProduct("Easy Fry Air Fryer", "Tefal", "Electronics",
                        "A countertop air fryer with a generous basket for quick family meals.",
                        "10499.00", LocalDate.of(2024, 4, 18), 11, "tefal-air-fryer.jpg")
        ));
    }

    private Product createProduct(
            String name,
            String brand,
            String category,
            String description,
            String price,
            LocalDate releaseDate,
            int stockQuantity,
            String imageName
    ) throws IOException {
        Product product = new Product();
        product.setName(name);
        product.setBrand(brand);
        product.setCategory(category);
        product.setDescription(description);
        product.setPrice(new BigDecimal(price));
        product.setReleaseDate(Date.valueOf(releaseDate));
        product.setProductAvailable(true);
        product.setStockQuantity(stockQuantity);
        product.setImageName(imageName);
        product.setImageType("image/jpeg");
        product.setImageDate(readImage(imageName));
        return product;
    }

    private byte[] readImage(String imageName) throws IOException {
        ClassPathResource image = new ClassPathResource("sample-products/" + imageName);
        try (InputStream inputStream = image.getInputStream()) {
            return inputStream.readAllBytes();
        }
    }
}
