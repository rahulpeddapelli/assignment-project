const addToListBtn =
document.getElementById("addToListBtn");

const submitPurchaseBtn =
document.getElementById("submitPurchaseBtn");

const purchaseBody =
document.getElementById("purchaseBody");

const tableBody =
document.getElementById("tableBody");

let purchaseItems = [];

let editId = null;

let tempEditIndex = null;

/* =========================
   ADD TO PURCHASE
========================= */

addToListBtn.addEventListener("click", () => {

    const name =
    document.getElementById("name").value;

    const item_type_id =
    document.getElementById("item_type_id").value;

    const purchase_date =
    document.getElementById("purchase_date").value;

    const stock_available =
    document.getElementById("stock_available").checked;

    if(

        !name ||

        !item_type_id ||

        !purchase_date

    ){

        alert("Please Fill All Required Fields");

        return;

    }

    const typeText =
    document.getElementById("item_type_id")
    .options[
        document.getElementById("item_type_id")
        .selectedIndex
    ].text;

    const item = {

        name,

        item_type_id,

        purchase_date,

        stock_available,

        typeText

    };

    if(editId){

        updateItem(editId, item);

    }
    else if(tempEditIndex !== null){

        purchaseItems[tempEditIndex] = item;

        tempEditIndex = null;

        addToListBtn.innerText =
        "Add To Purchase";

        renderPurchaseTable();

    }
    else{

        purchaseItems.push(item);

        renderPurchaseTable();

    }

    document.getElementById("itemForm").reset();

});

/* =========================
   RENDER TEMP TABLE
========================= */

function renderPurchaseTable(){

    purchaseBody.innerHTML = "";

    purchaseItems.forEach((item, index) => {

        purchaseBody.innerHTML += `

            <tr>

                <td>${item.name}</td>

                <td>${item.typeText}</td>

                <td>${item.purchase_date}</td>

                <td>

                    ${item.stock_available
                    ? "Available"
                    : "Out Of Stock"}

                </td>

                <td>

                    <button
                        onclick="editTempItem(${index})"
                    >
                        Edit
                    </button>

                    <button
                        onclick="deleteTempItem(${index})"
                    >
                        Delete
                    </button>

                </td>

            </tr>

        `;

    });

}

/* =========================
   EDIT TEMP ITEM
========================= */

function editTempItem(index){

    const item = purchaseItems[index];

    tempEditIndex = index;

    document.getElementById("name").value =
    item.name;

    document.getElementById("purchase_date").value =
    item.purchase_date;

    document.getElementById("stock_available").checked =
    item.stock_available;

    document.getElementById("item_type_id").value =
    item.item_type_id;

    addToListBtn.innerText =
    "Update Purchase Item";

}

/* =========================
   DELETE TEMP ITEM
========================= */

function deleteTempItem(index){

    purchaseItems.splice(index, 1);

    renderPurchaseTable();

}

/* =========================
   SUBMIT PURCHASE
========================= */

submitPurchaseBtn.addEventListener("click", async () => {

    if(!purchaseItems.length){

        alert("Please Add Items");

        return;

    }

    const response = await fetch("/add-items", {

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify(purchaseItems)

    });

    const data = await response.json();

    alert(data.message);

    purchaseItems = [];

    renderPurchaseTable();

    fetchItems();

});

/* =========================
   FETCH ITEMS
========================= */

async function fetchItems(){

    const response = await fetch("/items");

    const data = await response.json();

    tableBody.innerHTML = "";

    data.forEach((item) => {

        const purchaseDate =
        item.purchase_date.split("T")[0];

        tableBody.innerHTML += `

            <tr>

                <td>${item.id}</td>

                <td>${item.name}</td>

                <td>${item.type_name}</td>

                <td>${purchaseDate}</td>

                <td>

                    ${item.stock_available
                    ? "Available"
                    : "Out Of Stock"}

                </td>

                <td>

                    <button
                        onclick='editItem(
                            ${item.id},
                            ${JSON.stringify(item.name)},
                            ${JSON.stringify(purchaseDate)},
                            ${item.stock_available},
                            ${JSON.stringify(item.type_name)}
                        )'
                    >
                        Edit
                    </button>

                    <button
                        onclick="deleteItem(${item.id})"
                    >
                        Delete
                    </button>

                </td>

            </tr>

        `;

    });

}

/* =========================
   DELETE DATABASE ITEM
========================= */

async function deleteItem(id){

    const response =
    await fetch(`/delete-item/${id}`, {

        method:"DELETE"

    });

    const data = await response.json();

    alert(data.message);

    fetchItems();

}

/* =========================
   EDIT DATABASE ITEM
========================= */

function editItem(

    id,

    name,

    purchase_date,

    stock_available,

    type_name

){

    editId = id;

    document.getElementById("name").value =
    name;

    document.getElementById("purchase_date").value =
    purchase_date;

    document.getElementById("stock_available").checked =
    stock_available;

    const dropdown =
    document.getElementById("item_type_id");

    for(let option of dropdown.options){

        if(option.text === type_name){

            option.selected = true;

        }

    }

    addToListBtn.innerText =
    "Update Item";

}

/* =========================
   UPDATE DATABASE ITEM
========================= */

async function updateItem(id, item){

    const response = await fetch(

        `/update-item/${id}`,

        {

            method:"PUT",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify(item)

        }

    );

    const data = await response.json();

    alert(data.message);

    editId = null;

    addToListBtn.innerText =
    "Add To Purchase";

    fetchItems();

}

/* =========================
   INITIAL LOAD
========================= */

fetchItems();