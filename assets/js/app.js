const cl = console.log;

const postContainer = document.getElementById('postContainer');
const postForm = document.getElementById('postForm');
const titleControl = document.getElementById('title');
const contentControl = document.getElementById('content');
const userIdControl = document.getElementById('userId');
const addPostBtn = document.getElementById('addPostBtn');
const updatePostBtn = document.getElementById('updatePostBtn');
const loader = document.getElementById('loader');

function snackBar (title,icon){
    Swal.fire({
        title,
        icon,
        timer:1000
    })
 }

function toggleSpinner(flag){
    if(flag){
        loader.classList.remove('d-none');
    }else{
        loader.classList.add('d-none');
    }
}

let BASE_URL = `https://jsonplaceholder.typicode.com`;
let POST_URL = `${BASE_URL}/posts`;

function fetchAllPosts() {
    
    loader.classList.remove('d-none');

    let xhr = new XMLHttpRequest();
    xhr.open('GET', POST_URL);
    xhr.setRequestHeader('Auth', 'Token from LS');

    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status < 300 && xhr.readyState===4) {
            let data = JSON.parse(xhr.response);
            createCards(data);
        }else{
            //error
        }
            loader.classList.add('d-none');
    }
    xhr.send(null);
}

fetchAllPosts();

const createCards = (arr) => {
    let result = arr.map(post => {
        return `
            <div class="card mb-3 shadow rounded" id="${post.id}">
                <div class="card-header">
                    <h3 class="m-0">${post.title}</h3>
                </div>
                <div class="card-body">
                    <p class="m-0">${post.body}</p>
                </div>
                <div class="card-footer d-flex justify-content-between">
                    <button class="btn btn-sm btn-outline-primary" onclick="onEdit(this)">Edit</button>
                    <button class="btn btn-sm btn-outline-danger" onclick="onRemove(this)">Remove</button>
                </div>
            </div>
        `;
    }).join('');

    postContainer.innerHTML = result;
};


function onRemove (ele) {
    

  Swal.fire({
  title: "Do you want to remove the post ?",
  showCancelButton: true,
  confirmButtonText: "Remove",
}).then((result) => {
 
  if (result.isConfirmed) {

    loader.classList.remove('d-none');
    let Remove_id = ele.closest('.card').id;
    cl(Remove_id);

    let REMOVE_URL = `${BASE_URL}/posts/${Remove_id}`;

    let xhr = new XMLHttpRequest();

    xhr.open("DELETE",REMOVE_URL);

    xhr.send(null);

    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status < 300){
            let res = xhr.response;
            cl(res);
            snackBar(`The post with id ${Remove_id} is removed successfully !!!`,'success');
            ele.closest('.card').remove();
            loader.classList.add('d-none');
        }else{
            snackBar(`Something went wrong !!!`,'error');
        }
        loader.classList.add('d-none');
    }
    
  }
});
}

function onEdit(ele) {
    loader.classList.remove('d-none');
    // let Edit_id = ele.closest('.card').id;
    let Edit_id = ele.closest('.card').id;

    cl(Edit_id);
    localStorage.setItem('Edit_id',Edit_id);

    let EDIT_URL = `${POST_URL}/${Edit_id}`;

    let xhr = new XMLHttpRequest();

    xhr.open('GET',EDIT_URL);

    xhr.onload = function () {
        if(xhr.status >= 200 && xhr.status < 300){
            let res = JSON.parse(xhr.response);
            cl(res);

            titleControl.value = res.title;
            contentControl.value = res.body;
            userIdControl.value = res.userId;

            addPostBtn.classList.add('d-none');
            updatePostBtn.classList.remove('d-none');
        }else{
            snackBar(`Something went wrong !`,'error');
        }
        loader.classList.add('d-none');
    }


    xhr.send(null);
}

function onUpdateBlog () {
    let update_id = localStorage.getItem('Edit_id');
    cl(update_id);

    let UPDATED_OBJ = {
        title : titleControl.value,
        body : contentControl.value,
        userId : userId.value,
        id : update_id
    }
    cl(UPDATED_OBJ);

    let update_url = `${BASE_URL}/posts/${update_id}`;

    let xhr = new XMLHttpRequest();

    xhr.open("PATCH",update_url);

    xhr.setRequestHeader("Content-Type", "application/json");

    xhr.onload = function () {
        cl(xhr.status);
        if(xhr.status >= 200 && xhr.status < 300){
            let res = JSON.parse(xhr.response);
            cl(res);
            let card = document.getElementById(update_id);
             card.querySelector('.card-header h3').innerText = UPDATED_OBJ.title;
            card.querySelector('.card-body p').innerText = UPDATED_OBJ.body;

            postForm.reset();

            addPostBtn.classList.remove('d-none');
            updatePostBtn.classList.add('d-none');

            snackBar(`POST updated successfully !!!`,'success');


        }else{
            snackBar(`Something went wrong !!!`,'error');
        }
        
    }

   xhr.send(JSON.stringify(UPDATED_OBJ));

}

function onPostSubmit(eve) {
    eve.preventDefault();

    let postObj = {
        title: titleControl.value,
        body: contentControl.value,
        userId: userIdControl.value
    };

    

    let xhr = new XMLHttpRequest();
    xhr.open("POST", POST_URL);
    xhr.setRequestHeader("Content-type", "application/json");

    xhr.onload = function () {
        if (xhr.status === 201){
            let res = JSON.parse(xhr.response);

            let card = document.createElement('div');
            card.className = `card mb-3 shadow rounded`;
            card.id = res.id;

            card.innerHTML = `
                            <div class="card-header">
                                <h3 class="m-0">${postObj.title}</h3>
                            </div>
                            <div class="card-body">
                                <p class="m-0">${postObj.body}</p>
                            </div>
                            <div class="card-footer d-flex justify-content-between">
                                <button class="btn btn-sm btn-outline-primary" onclick="onEdit(this)">Edit</button>
                                <button class="btn btn-sm btn-outline-danger" onclick="onRemove(this)">Remove</button>
                            </div>  
            ` 

            postContainer.append(card);
            snackBar("New Post is created successfully!", "success");
            eve.target.reset();
        } else {
            snackBar(`Something went wrong !!!`,'error');
        }
    };

    xhr.send(JSON.stringify(postObj));
}

postForm.addEventListener('submit', onPostSubmit);
updatePostBtn.addEventListener('click',onUpdateBlog);





