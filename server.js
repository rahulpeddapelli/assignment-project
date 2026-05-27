const express = require("express");

const cors = require("cors");

const db = require("./db");

const app = express();

app.use(cors());

app.use(express.json());

app.use(express.static("public"));

/* =========================
   GET ITEMS
========================= */

app.get("/items", (req, res) => {

    const sql = `

        SELECT

            items.id,
            items.name,
            items.purchase_date,
            items.stock_available,

            item_types.type_name

        FROM items

        JOIN item_types

        ON items.item_type_id = item_types.id

        ORDER BY items.id DESC

    `;

    db.query(sql, (err, result) => {

        if(err){

            return res.status(500).json({
                message:"Database Error"
            });

        }

        res.json(result);

    });

});

/* =========================
   ADD MULTIPLE ITEMS
========================= */

app.post("/add-items", (req, res) => {

    const items = req.body;

    if(!items.length){

        return res.status(400).json({
            message:"No items provided"
        });

    }

    for(let item of items){

        if(

            !item.name ||

            !item.purchase_date ||

            !item.item_type_id

        ){

            return res.status(400).json({
                message:"All required fields required"
            });

        }

    }

    const sql = `

        INSERT INTO items

        (name, purchase_date, stock_available, item_type_id)

        VALUES ?

    `;

    const values = items.map((item) => [

        item.name,

        item.purchase_date,

        item.stock_available,

        item.item_type_id

    ]);

    db.query(sql, [values], (err, result) => {

        if(err){

            return res.status(500).json({
                message:"Insert Failed"
            });

        }

        res.json({
            message:"Items Added Successfully"
        });

    });

});

/* =========================
   DELETE ITEM
========================= */

app.delete("/delete-item/:id", (req, res) => {

    const sql = `
        DELETE FROM items
        WHERE id=?
    `;

    db.query(sql, [req.params.id], (err) => {

        if(err){

            return res.status(500).json({
                message:"Delete Failed"
            });

        }

        res.json({
            message:"Item Deleted Successfully"
        });

    });

});

/* =========================
   UPDATE ITEM
========================= */

app.put("/update-item/:id", (req, res) => {

    const {

        name,

        purchase_date,

        stock_available,

        item_type_id

    } = req.body;

    if(

        !name ||

        !purchase_date ||

        !item_type_id

    ){

        return res.status(400).json({
            message:"All required fields required"
        });

    }

    const sql = `

        UPDATE items

        SET

        name=?,
        purchase_date=?,
        stock_available=?,
        item_type_id=?

        WHERE id=?

    `;

    db.query(

        sql,

        [

            name,

            purchase_date,

            stock_available,

            item_type_id,

            req.params.id

        ],

        (err) => {

            if(err){

                return res.status(500).json({
                    message:"Update Failed"
                });

            }

            res.json({
                message:"Item Updated Successfully"
            });

        }

    );

});

app.listen(5000, () => {

    console.log("Server Running On Port 5000");

});