package com.firstproject.ecom_proj;

import com.firstproject.ecom_proj.config.SampleProductSeeder;
import com.firstproject.ecom_proj.model.Product;
import com.firstproject.ecom_proj.repo.ProductRepo;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
class EcomProjApplicationTests {

	@Autowired
	private ProductRepo productRepo;

	@Autowired
	private SampleProductSeeder sampleProductSeeder;

	@Test
	void seedsProductsWithImagesAndPreservesExistingChanges() throws Exception {
		List<Product> products = productRepo.findAll();

		assertEquals(8, products.size());
		assertTrue(products.stream().allMatch(product ->
				"image/jpeg".equals(product.getImageType())
						&& product.getImageDate() != null
						&& product.getImageDate().length > 3
						&& (product.getImageDate()[0] & 0xFF) == 0xFF
						&& (product.getImageDate()[1] & 0xFF) == 0xD8
						&& (product.getImageDate()[2] & 0xFF) == 0xFF));

		Product existingProduct = products.get(0);
		existingProduct.setBrand("User updated brand");
		productRepo.saveAndFlush(existingProduct);

		sampleProductSeeder.run();

		Product unchangedProduct = productRepo.findById(existingProduct.getId()).orElseThrow();
		assertEquals("User updated brand", unchangedProduct.getBrand());
		assertEquals(8, productRepo.count());
	}
}
