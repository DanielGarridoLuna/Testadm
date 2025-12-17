const db = firebase.firestore();

var productos = [];
var ids = [];

function verproductos(cate){
    let espaciocartas=document.getElementById('cartas');

    espaciocartas.innerHTML='';

    db.collection("Productos").where("Categoria", "==", cate)
    .get().then((querySnapshot) => {
        querySnapshot.forEach((doc) => {
            espaciocartas.innerHTML+=`
          <div class="card m-2" style="width: 18rem;">
  <img src="${doc.data().Imagen}" class="card-img-top" alt="...">
  <div class="card-body">
    <h5 class="card-title">${doc.data().Producto}</h5>
    <h5 class="card-title">$${doc.data().PrecioV}</h5>
  <button type="button" class="btn btn-success w-100" onclick="agregar('${doc.id}')">Agregar a carrito</button>
  </div>
</div>
         `;
        });
    });
}

function agregar(id){
  
  if (ids.includes(id) == false) {
    ids.push(id);
    AgregarCarro(id);
    alert('Se agrego');
} else {
    let indice = ids.indexOf(id);
    productos[indice].Cantidad = productos[indice].Cantidad + 1;
    alert('Aumento');
}

actualizar();
}

function actualizar() {
  localStorage.setItem('ListaIds', JSON.stringify(ids));
  localStorage.setItem('ListaProductos', JSON.stringify(productos));
}

const AgregarCarro = (idprod) => {
  let item = {
      Idproducto: idprod,
      Cantidad: 1,
  }
 productos.push(item);

  return item;
}

function vercarro(){

  let contador = 0;
  var total=0;
  var totalR=0;
  var valor, valorR;
  let concepto='';
  total=parseFloat(total);
  totalR=parseFloat(totalR);

  const tabla=document.getElementById('carprod');
  
  tabla.innerHTML=``;
  
  productos.forEach(elemento => {
      let id = productos[contador].Idproducto;
      let cantidad = productos[contador].Cantidad;

      cantidad=parseInt(cantidad);


      var docRef = db.collection("Productos").doc(id);

  docRef.get().then((doc) => {
      if (doc.exists) {
          tabla.innerHTML += `
          <div class="card m-2" style="width: 80%;">
          <img src="${doc.data().Imagen}" class="card-img-top" >
          <div class="card-body">
            <p>${cantidad} piezas</p>
            <p>$${doc.data().PrecioV}</p>
            
            <button class="btn btn-danger w-100 m-1" onclick="quitarproducto('${doc.id}')">Borrar</button>
          </div>
        </div>
          `;
      concepto=concepto+cantidad+" "+doc.data().Producto+", ";
     
      valorR=parseFloat(doc.data().Precio)*cantidad;  
      valor=parseFloat(doc.data().PrecioV)*cantidad;   
      totalR=totalR+valorR;
      total=total+valor;
      localStorage.setItem('TotalVenta',total);
      localStorage.setItem('TotalVentaR',totalR);
      localStorage.setItem('Concepto',concepto);
      const totalventa = document.getElementById("txttotal");
  
      totalventa.innerHTML=`
      <h5 class="offcanvas-title" id="offcanvasExampleLabel">Total:$${total}</h5>
      `;
      } else {
          alert("No existe ningun producto con ese id");
      }
  }).catch((error) => {
     alert("Error al revisar el producto con el id:"+error);
  });

              

      contador = contador + 1;
  });

  


}

function cargar(){
  ids = JSON.parse(localStorage.getItem('ListaIds'));
  productos = JSON.parse(localStorage.getItem('ListaProductos'));

  if (ids == null) {
      ids = [];
  }
  if (productos == null) {
      productos = [];
  }

}

cargar();

function quitarproducto(id){

    let indice = ids.indexOf(id);
    ids.splice(indice, 1);
    productos.splice(indice, 1);
actualizar();
vercarro();
}

function rellenardeuda(){
  let idprod=document.getElementById('inempleado').value;

  var docRef = db.collection("Deudas").doc(idprod);

  docRef.get().then((doc) => {
      if (doc.exists) {
          document.getElementById('indeuda').value= `${doc.data().Deuda}`;
      } else {
          alert("Ese empleado no tiene deudas");
      }
  }).catch((error) => {
      console.log("Error getting document:", error);
  });
}

function vender(tipo){

  let FECHA;
  const hoy = new Date();

  let day = hoy.getDate();
  let month = hoy.getMonth() + 1;
  let year = hoy.getFullYear();

  if(month < 10){
      if(day<10){
        FECHA=year+"-0"+month+"-0"+day;
      }else{
        FECHA=year+"-0"+month+"-"+day;
      }
   }else{
    if(day<10){
      FECHA=year+"-"+month+"-0"+day;
    }else{
      FECHA=year+"-"+month+"-"+day;
    }
    }


 let  total = localStorage.getItem('TotalVenta');
 let  totalR = localStorage.getItem('TotalVentaR');
 let  concepto = localStorage.getItem('Concepto');

 total=parseFloat(total);
 totalR=parseFloat(totalR);

  db.collection("Ventas").add({
 Total:total,
 TotalR:totalR,
 Ganacia:total-totalR,
 Concepto:concepto,
 Fiado:tipo,
 Fecha:FECHA
  
  })
  .then((docRef) => {
    
    let contador = 0;
  
    
    productos.forEach(elemento => {
        let id = productos[contador].Idproducto;
        let cantidad = productos[contador].Cantidad;
        cantidad=parseInt(cantidad);
        var docRef = db.collection("Productos").doc(id);
  
    docRef.get().then((doc) => {
        if (doc.exists) {
           restar(doc.id,cantidad, doc.data().Existencia);
        } else {
            alert("No existe ningun producto con ese id");
        }
    })
    .catch((error) => {
       alert("Error al revisar el producto con el id:"+error);
    });
  
                
  
        contador = contador + 1;
    });
  

  }).then(()=>{
    limpiar()
  })
  .catch((error) => {
      alert("Error al añadir el producto:"+error);
  });
}

function fiar(){
  let id=document.getElementById('inempleado').value;
  var docRef = db.collection("Deudas").doc(id);
  let deuda=document.getElementById('indeuda').value;
  let  total = localStorage.getItem('TotalVenta');
  total=parseFloat(total);
  deuda=parseFloat(deuda);

  return docRef.update({
      Deuda:deuda+total
  })
  .then(() => {
    vender(true);
     
  })
  .catch((error) => {
    alert("Error al actualizar la deuda: "+ error);
  });
}

function nombrar(){
  let opciones=document.getElementById('inempleado');

  opciones.innerHTML='';

      db.collection("Deudas")
      .get()
      .then((querySnapshot) => {
          querySnapshot.forEach((doc) => {
             opciones.innerHTML+= `
             <option value="${doc.id}">${doc.id}</option>
             `;
          });
      }
      
      )
      .catch((error) => {
          console.log("Error getting documents: ", error);
      });
  
  
  
}

function restar(idprod, cantidad, existencia){
  
  var docRef = db.collection("Productos").doc(idprod);

  cantidad=parseInt(cantidad);
  existencia=parseInt(existencia);

  return docRef.update({
  Existencia:existencia-cantidad
})
.catch((error) => {
  alert("Error al actualizar el producto: "+ error);
});

}

function limpiar(){
  localStorage.setItem('TotalVenta',0);
  localStorage.setItem('TotalVentaR',0);
  localStorage.setItem('Concepto','');
  localStorage.setItem('ListaIds','');
  localStorage.setItem('ListaProductos', '');
  productos = [];
  ids = [];

  alert("La venta se realizo exitosamente");
  vercarro();
  const totalventa = document.getElementById("txttotal");

  totalventa.innerHTML=`
  <h5 class="offcanvas-title" id="offcanvasExampleLabel">Total:$0</h5>
  `;
}