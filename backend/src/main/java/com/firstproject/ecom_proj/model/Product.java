package com.firstproject.ecom_proj.model;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.Date;

@Entity
@Data
@NoArgsConstructor
public class Product {
    @Id
    @GeneratedValue(strategy= GenerationType.IDENTITY)
    private int id;
    private String description;
    private String name;
    private String brand;
    private BigDecimal price;
//    @JsonFormat(shape=JsonFormat.Shape.STRING,pattern="dd-MM-yyyy")
    private Date releaseDate;
    private boolean productAvailable;
    private int stockQuantity;
    private String category;
    private String imageName;
    private String imageType;
//    we can store image on cloud storage and to keep it simple in databse we are storing

//    to use byte we need to use an annotation anmes lob
    @Lob
    private byte[] imageDate;

}
