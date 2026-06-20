let allProducts =[]

let carts = []

async function getProduct() {
    try{
        document.getElementById('productsGrid').innerHTML = `<div>Loading Products</div>`;

        let products = await fetch("https://dummyjson.com/products")
        let data = await products.json()
        allProducts = data.products

        displayProducts(allProducts)

       
    }
    catch(error){ 
        console.log(error) 
        document.getElementById('productsGrid').innerHTML = `<div>Loading Products</div>`;
    }
    
}

function displayProducts(products){
    let grid = document.getElementById('productsGrid')

    let cardHtml = products.map((product) => {
        return `
            <div class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
                <img src="${product.thumbnail}" alt="${product.title}"
                    class="w-full h-48 object-cover cursor-pointer"
                    onclick="viewProductDetails(${product.id})">
                <div class="p-4">
                    <h3 class="font-semibold text-lg cursor-pointer hover:text-blue-600"
                        onclick="viewProductDetails(${product.id})">
                        
                        ${product.title}
                    </h3>
                    <p class="text-gray-600 text-sm">${product.category}</p>
                    <div class="flex justify-between items-center mt-2">
                        <span class="text-2xl font-bold text-blue-600">$${product.price}</span>
                        <span class="text-sm">⭐ ${product.rating}</span>
                    </div>
                    <button onclick="addToCart(${product.id})"
                            class="w-full mt-3 bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition">
                            <i class="fas fa-cart-plus"></i>Add to cart

                    </button>


                </div>


            </div>
          `  
        
    })

    grid.innerHTML = cardHtml.join('')

}
//Update the UI of product
function searchProducts(){
    let searchText =document.getElementById('searchInput').value.trim().toLowerCase()

    let filteredProduct = allProducts.filter((product) => {
        return product.title.toLowerCase().includes(searchText) || product.category.toLowerCase().includes(searchText)
    })

    displayProducts(filteredProduct)
}

document.getElementById('searchInput').addEventListener('input', searchProducts)

async function viewProductDetails(productId){
    try{
        let response =await fetch(`https://dummyjson.com/products/${productId}`)
        let product = await response.json()

        let modalContent = document.getElementById('modalContent')
        modalContent.innerHTML = `
            <div class="flex flex-col md:flex-row gap-6">
                <img src="${product.thumbnail}" class="w-full md:w-64 h-64 object-contain">
                <div>
                    <h2 class="text-2xl font-bold">${product.title}</h2>
                    <p class="text-gray-600 mt-1">${product.category}</p>
                    <p class="text-3xl font-bold text-blue-600 mt-2">$${product.price}</p>
                    <p class="text-sm text-gray-500 mt-1">⭐ ${product.rating} | 📦 stock: ${product.stock}</p>
                    <p class="mt-4 text-gray-700">${product.description}</p>
                    <button onclick="addToCartAndClose(${product.id})"
                            class="mt-4 bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 transition">
                        <i class="fas fa-cart-pus"></i>Add to Cart

                    </button>
                </div>

            </div>
        `;
        
        document.getElementById('productModal').classList.remove('hidden')
        document.getElementById('productModal').classList.add('flex')
        

    } catch (error){
            alert("Product not found")
    }
}

function closeProductModal(){
    let modal = document.getElementById("productModal")

    modal.classList.remove('flex')
    modal.classList.add('hidden')

}

function addToCart(productId){
    let product = allProducts.find(p => p.id === productId)

    let existing = carts.find(p => p.id === product.id)
    if (existing){
        existing.quantity = existing.quantity + 1
    }
    else{
        let item= {
            id: product.id,
            title: product.title,
            price: product.price,
            thumbnail: product.thumbnail,
            quantity: 1,

        }
        
        carts.push(item)
    }

    updateCartDisplay(carts)

}
document.getElementById('closeModalBtn').addEventListener('click', closeProductModal);

function updateCartDisplay(){
    let itemCount = carts.reduce((count, item) => count + item.quantity, 0)
    document.getElementById('cartCount').innerText = itemCount

    let cartContent = document.getElementById('cartContent') 

    if(carts.length === 0){
        cartContent.innerHTML = `<p class=" text-gray-600">Your cart is empty</p>`
        document.getElementById('cartTotal').textContent = '$0.00';
        return; 
    } 
   

    let cartItemsHtml =carts.map(item => {
        return `
        <div class="flex items-center gap-4 border-b pb-4">
            <img src="${item.thumbnail}" class="w-16 h-16 object-cover rounded">
            <div class=" flex-1">
                <h3 class="font-semibold">${item.title}</h3>
                <p class="text-blue-600">$${item.price}</p>
            </div>
            <div class="flex items-center gap-2">
                <button onclick="updateQuantity(${item.id}, ${item.quantity -1})"
                        class="w-8 h-8 bg-gray-200 rounded hover:bg-gray-300">-</button>
                <span class="w-8 text-center">${item.quantity}</span>
                <button onclick="updateQuantity(${item.id}, ${item.quantity + 1})"
                        class="w-8 bg-gray-200 rounded hover:bg-gray-300">+</button>
            </div>
            <button onclick="removeFromCart(${item.id})"
                    class ="text-red-500 hover:text-red-700">
                  <i class="fas fa-trash"></i>      
            </button>

        </div>
     `
    });

    
    cartContent.innerHTML = `<div class="space-y-4">${cartItemsHtml.join('')}</div>`;
    document.getElementById('cartTotal').textContent = `$${calculateTotal().toFixed(2)}`;
    

}

function calculateTotal(){
   return  carts.reduce((total, item) => total + (item.price * item.quantity), 0)   
            
}

function updateQuantity(productId, quantity){
    let item = carts.find(p => p.id === productId)
    if (!item) return 

    if (quantity <= 0) {
        carts = carts.filter(p => p.id !== productId)
    } else {
        item.quantity = quantity
    }
    updateCartDisplay()
}

function removeFromCart(productId){
    carts = carts.filter(p => p.id !==productId )

    updateCartDisplay()

}

document.getElementById('cartBtn').addEventListener('click', openCartModal);
document.getElementById('closeCartBtn').addEventListener('click', closeCartModal);

function openCartModal(){
    updateCartDisplay();

    document.getElementById('cartModal').classList.remove('hidden');
    document.getElementById('cartModal').classList.add('flex');
}

function closeCartModal(){
    document.getElementById('cartModal').classList.add('hidden')
    document.getElementById('cartModal').classList.remove('flex')
}
        
document.getElementById('checkoutBtn').addEventListener('click', checkOut);

function checkOut(){
     if(carts.length === 0){
        alert('Empty Cart')
      return
    }

    let itemCount = carts.reduce((count, item) => count + item.quantity, 0)

    alert(`Total items: ${itemCount} , Total Price: $${calculateTotal().toFixed(2)}`);


    carts = [];
    updateCartDisplay();
    closeCartModal();
     
}


getProduct()
