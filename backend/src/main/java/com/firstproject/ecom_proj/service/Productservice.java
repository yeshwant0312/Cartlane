package com.firstproject.ecom_proj.service;

import com.firstproject.ecom_proj.model.Product;
import com.firstproject.ecom_proj.repo.ProductRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Service
public class Productservice {

    @Autowired
    private ProductRepo repo;
     public List<Product> getProducts(){
        return repo.findAll();
    }

    public Product getProductbyId(int id) {
         return repo.findById(id).orElse(null);
    }

    public Product addProduct(Product product, MultipartFile imageFile) throws IOException {
         //to send the image we have to convert to bytes
        product.setImageName(imageFile.getOriginalFilename());
        product.setImageType(imageFile.getContentType());
        product.setImageDate(imageFile.getBytes());
        return repo.save(product);
    }

    public Product updateProduct(int id, Product product, MultipartFile imageFile) throws IOException {
         product.setImageDate(imageFile.getBytes());
         product.setImageName(imageFile.getOriginalFilename());
         product.setImageType(imageFile.getContentType());
         return repo.save(product);
    }


    public void delete(int id) {
         repo.deleteById(id);
    }

    public List<Product> searchProducts(String keyword) {
         return repo.searchProducts(keyword);
    }
}
