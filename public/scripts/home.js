//////////////////////////////////////////////////////////////////////////////////////////////////////////
import { app, auth, db } from './firebase.js';
import { getAuth, onAuthStateChanged  } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";
import { getFirestore, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection, arrayUnion} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";

async function tryUserLogin(user) {
  const uid = user.uid;
  console.log("User is signed in with UID:", uid);

  // attempts getting user data
  try {
    const userRef = doc(db, "Users", uid);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) {
      try {
        await setDoc(userRef, { email: user.email, createdAt: new Date() });
      } catch (error) {
        console.log(error);
      }
    }
  } catch (error) {
    console.log(error);
  }
}

// runs when login state changes
onAuthStateChanged(auth, (user) => {
  if (user) {
    tryUserLogin(user);
    loadUserData();
    setGreeting(user);
  } else {
    // User is signed out
    console.log("User is signed out");
    window.location.href = '/loginpage.html';
  }
});


// sets initial greeting on dashboard
let loaded = false;
function setGreeting(user) {
  if(loaded) {
    document.getElementById("welcomeHeader").innerHTML = `Welcome ${getAuth().currentUser.displayName},`;
  } else {
    setGreeting(user);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  loaded = true;
  const logoutButton = document.getElementById('logoutButton');
  logoutButton.addEventListener('click', () => {
    auth.signOut();
  })

  document.getElementById("cancelAddSavings").addEventListener('click', () => {

    let savingsName = document.getElementById("savingsName");
    let savingsAmount = document.getElementById("savingsAmount");
    let savingsDate = document.getElementById("savingsDate");

    if(savingsName.value == "" && savingsAmount.value == "" && savingsDate.value =="") {
      document.getElementById("addSavingsPopup").style.display = "none";
    } else {
      if(confirm("Are you sure you would like to cancel?")) {
        document.getElementById("addSavingsPopup").style.display = "none";
        savingsName.value = "";
        savingsAmount.value = "";
        savingsDate.value = "";
      } else {
      }
    }

    
  });

  document.getElementById("addSavingsPopupButton").addEventListener('click', () => {
    document.getElementById("addSavingsPopup").style.display = "block";



    if(!addSavingsListenerAdded) {
      document.getElementById("addSavings").addEventListener('click', () => {

        const savingsName = document.getElementById("savingsName");
        const savingsAmount = document.getElementById("savingsAmount");
        const savingsDate = document.getElementById("savingsDate");

        let validInput = true;
        if(savingsName.value === '') {
          alert("Please enter a name!");
          validInput = false;
        } else if(savingsAmount.value === '') {
          alert("Please enter an amount!");
          validInput = false;
        } else if(parseFloat(savingsAmount.value) < 0) {
          alert("Please enter a positive amount!");
          validInput = false;
        } else if(savingsDate.value === '') {
          alert("Please enter a date!");
          validInput = false;
        }

        if(validInput) {
          // This creates a date at UTC midnight
          const utcDate = new Date(savingsDate.value);

          // getTimezoneOffset() returns the difference in minutes (e.g., 420 for PDT)
          const timezoneOffset = utcDate.getTimezoneOffset() * 60000; // convert minutes to milliseconds
          const correctedDate = new Date(utcDate.getTime() + timezoneOffset);
          const newSavings = new Savings({
            name: savingsName.value,
            amount: savingsAmount.value,
            date: correctedDate
          });

          savingsName.value = "";
          savingsAmount.value = "";
          savingsDate.value = "";

          addSavingsToArr(newSavings);
          updateSavingsContent();
          updateSavingsTotal();
          document.getElementById("addSavingsPopup").style.display = "none";
        }
      })
      addSavingsListenerAdded = true;
    }
  })


  document.getElementById("cancelAddExpenses").addEventListener('click', () => {
    let expensesName = document.getElementById("expensesName");
    let expensesAmount = document.getElementById("expensesAmount");
    let expensesDate = document.getElementById("expensesDate");

    if(expensesName.value == "" && expensesAmount.value == "" && expensesDate.value == "") {
      document.getElementById("addExpensesPopup").style.display = "none";
    } else {
        if(confirm("Are you sure you would like to cancel?")) {
          document.getElementById("addExpensesPopup").style.display = "none";
          expensesName.value = "";
          expensesAmount.value = "";
          expensesDate.value = "";
        } else {
        }
    }

  });

  document.getElementById("addExpensesPopupButton").addEventListener('click', () => {
    document.getElementById("addExpensesPopup").style.display = "block";

    

    if(!addExpensesListenerAdded) {
      document.getElementById("addExpenses").addEventListener('click', () => {

        const expensesName = document.getElementById("expensesName");
        const expensesAmount = document.getElementById("expensesAmount");
        const expensesDate = document.getElementById("expensesDate");

        let validInput = true;
        if(expensesName.value === '') {
          alert("Please enter a name!");
          validInput = false;
        } else if(expensesAmount.value === '') {
          alert("Please enter an amount!");
          validInput = false;
        } else if(parseFloat(expensesAmount.value) < 0) {
          alert("Please enter a positive amount!");
          validInput = false;
        } else if(expensesDate.value === '') {
          alert("Please enter a date!");
          validInput = false;
        }

        if(validInput) {
          // This creates a date at UTC midnight
          const utcDate = new Date(expensesDate.value);

          // getTimezoneOffset() returns the difference in minutes (e.g., 420 for PDT)
          const timezoneOffset = utcDate.getTimezoneOffset() * 60000; // convert minutes to milliseconds
          const correctedDate = new Date(utcDate.getTime() + timezoneOffset);

          const newExpenses = new Expenses({
              name: expensesName.value,
              amount: expensesAmount.value,
              date: correctedDate
          });

          expensesName.value = "";
          expensesAmount.value = "";
          expensesDate.value = "";

          addExpensesToArr(newExpenses);
          updateExpensesContent();
          updateExpensesTotal();
          document.getElementById("addExpensesPopup").style.display = "none";
        }

      })

      addExpensesListenerAdded = true;
    }
  })


});



//////////////////////////////////////////////////////////////////////////////////////////////////////////

let savingsArr = [];
let expensesArr = [];

class Savings {

  constructor(data) {
    this.id = data.id || crypto.randomUUID();
    this.name = data.name;
    this.amount = data.amount;
    this.date = data.date;
    this.type = "savings";
  }

}

class Expenses {
  
  constructor(data) {
    this.id = data.id || crypto.randomUUID();
    this.name = data.name;
    this.amount = data.amount;
    this.date = data.date;
    this.type = "expenses";
  }

}


let addSavingsListenerAdded = false;
let addExpensesListenerAdded = false;



async function loadUserData() {
    console.log("Loading user data...");

    const minDate = document.getElementById("minDate");
    const maxDate = document.getElementById("maxDate");

    savingsArr = await getSavingsFromDB();
    expensesArr = await getExpensesFromDB();
    
    updateSavingsContent();
    updateSavingsTotal();
    updateExpensesContent();
    updateExpensesTotal();
    setInitialDateFilter();
    updateSummaryContent(minDate.value, maxDate.value);

}


function updateSavingsContent() {
  const listArea = document.getElementById("savingsContent");
  listArea.innerHTML = "";

  for(let i = 0; i < savingsArr.length; i++) {

    let div = document.createElement("div");
    div.classList.add("entry");
    

    let title = document.createElement("h3");
    title.innerHTML = savingsArr[i].name;
    

    let amount = document.createElement("h3");
    amount.innerHTML = "+" + savingsArr[i].amount;

    const dateFormat = {
      weekday: 'short', // "Thu"
      year: 'numeric',    // "2025"
      month: 'short',     // "Oct"
      day: 'numeric'      // "2"
    };

    let date = document.createElement("p");
    date.innerHTML = savingsArr[i].date.toLocaleDateString('en-US', dateFormat);

    // Create a container for the name and amount in one line (flex container)
    let titleAmountContainer = document.createElement("div");
    titleAmountContainer.classList.add("title-amount-container");
    titleAmountContainer.classList.add("savingsItem");
    
    let deleteBtn = document.createElement("button");
    deleteBtn.innerHTML = "❌";
    deleteBtn.style.backgroundColor = "transparent";
    deleteBtn.style.fontSize = "10px";
    deleteBtn.style.border = "none";
    deleteBtn.dataset.id = savingsArr[i].id;
    deleteBtn.addEventListener("click", async function() {

      const idToDelete = this.dataset.id;

      if(confirm("Are you sure you would like to delete Savings Item?")) {
        for(let i = 0; i < savingsArr.length; i++) {
          if(idToDelete === savingsArr[i].id) {
            savingsArr.splice(i, 1);
            break;
          }
        }

        await deleteSavingsFromDB(idToDelete);

        updateSavingsContent();
        updateSavingsTotal();
      }
    });
    
    let dateDeleteContainer = document.createElement("div");
    dateDeleteContainer.classList.add("dateDeleteContainer");
    dateDeleteContainer.appendChild(date);
    dateDeleteContainer.appendChild(deleteBtn);
    
    // Append name and amount to this container
    titleAmountContainer.appendChild(title);
    titleAmountContainer.appendChild(amount);

    div.appendChild(titleAmountContainer);
    //div.appendChild(date);
    div.appendChild(dateDeleteContainer);

    listArea.appendChild(div);
  }

  listArea.scrollTop = listArea.scrollHeight;
}

function updateExpensesContent() {
  const listArea = document.getElementById("expensesContent");
  listArea.innerHTML = "";


  for(let i = 0; i < expensesArr.length; i++) {


    let div = document.createElement("div");
    div.classList.add("entry");
   


    let title = document.createElement("h3");
    title.innerHTML = expensesArr[i].name;
   


    let amount = document.createElement("h3");
    amount.innerHTML = "-" + expensesArr[i].amount;


    const dateFormat = {
      weekday: 'short', // "Thu"
      year: 'numeric',    // "2025"
      month: 'short',     // "Oct"
      day: 'numeric'      // "2"
    };


    let date = document.createElement("p");
    date.innerHTML = expensesArr[i].date.toLocaleDateString('en-US', dateFormat);


    // Create a container for the name and amount in one line (flex container)
    let titleAmountContainer = document.createElement("div");
    titleAmountContainer.classList.add("title-amount-container");
    titleAmountContainer.classList.add("expensesItem");
   
    let deleteBtn = document.createElement("button");
    deleteBtn.innerHTML = "❌";
    deleteBtn.style.backgroundColor = "transparent";
    deleteBtn.style.fontSize = "10px";
    deleteBtn.style.border = "none";
    deleteBtn.dataset.id = expensesArr[i].id;
    deleteBtn.addEventListener("click", async function() {

      const idToDelete = this.dataset.id;

      if(confirm("Are you sure you would like to delete Expenses Item?")) {
        for(let i = 0; i < expensesArr.length; i++) {
          if(idToDelete === expensesArr[i].id) {
            expensesArr.splice(i, 1);
            break;
          }
        }

        await deleteExpensesFromDB(idToDelete);

        updateExpensesContent();
        updateExpensesTotal();
      }

    })
   
    let dateDeleteContainer = document.createElement("div");
    dateDeleteContainer.classList.add("dateDeleteContainer");
    dateDeleteContainer.appendChild(date);
    dateDeleteContainer.appendChild(deleteBtn);
   
    // Append name and amount to this container
    titleAmountContainer.appendChild(title);
    titleAmountContainer.appendChild(amount);


    div.appendChild(titleAmountContainer);
    //div.appendChild(date);
    div.appendChild(dateDeleteContainer);


    listArea.appendChild(div);
  }


  listArea.scrollTop = listArea.scrollHeight;
}

function updateSavingsTotal() {
  let savingsTotal = 0;

  for(let i = 0; i < savingsArr.length; i++) {
    savingsTotal += parseFloat(savingsArr[i].amount);
  }
  document.getElementById("savingsTotalContent").innerHTML = "+" + savingsTotal;
  const minDate = document.getElementById("minDate").value;
  const maxDate = document.getElementById("maxDate").value;
  updateSummaryContent(minDate, maxDate);
}

function updateExpensesTotal() {
  let expensesTotal = 0;


  for(let i = 0; i < expensesArr.length; i++) {
    expensesTotal += parseFloat(expensesArr[i].amount);
  }
  document.getElementById("expensesTotalContent").innerHTML = "-" + expensesTotal;
  const minDate = document.getElementById("minDate").value;
  const maxDate = document.getElementById("maxDate").value;
  updateSummaryContent(minDate, maxDate);
}

function cleanDataForFirestore(data) {
  if (data && typeof data === 'object' && data.constructor && data.constructor.name !== 'Object') {
      // If it's a custom class instance, convert it to a plain object.
      // The most reliable way is often JSON serialization/deserialization.
      return JSON.parse(JSON.stringify(data));
  }
  // If it's already a plain object or a primitive, return it as is.
  return data;
}

async function addSavingsToDB(newSavings) {
  // 1. Authentication Check (No changes here)
  const user = getAuth(app).currentUser;
  if (!user) {
    console.error("Authentication Error: No user is currently signed in.");
    return;
  }

  // Converts your class instance into a plain object for Firestore.
  const firestoreSafeSavings = cleanDataForFirestore(newSavings);
  
  // ✅ Best Practice: The document's ID is the savings ID.
  // We remove the 'id' field from the data we're saving to avoid storing it twice.
  delete firestoreSafeSavings.id; 

  try {
    // 2. Build the NEW Document Reference
    // The path now targets a new document inside a 'Savings' subcollection.
    // Path: Users/{uid}/Savings/{newSavings.id}
    const savingsDocRef = doc(db, "Users", user.uid, "Savings", newSavings.id);

    // 3. Save the document using setDoc
    // This single command creates a new document with the specified ID.
    // It's much simpler than checking for existence and using arrayUnion.
    await setDoc(savingsDocRef, firestoreSafeSavings);

    console.log(`✅ New savings document created with ID: ${newSavings.id}`);

  } catch (e) {
    console.error("Error adding savings document:", e);
  }
}

async function addExpensesToDB(newExpenses) {
  // 1. Authentication Check (No changes here)
  const user = getAuth(app).currentUser;
  if (!user) {
    console.error("Authentication Error: No user is currently signed in.");
    return;
  }


  // Converts your class instance into a plain object for Firestore.
  const firestoreSafeExpenses = cleanDataForFirestore(newExpenses);
 
  // ✅ Best Practice: The document's ID is the expenses ID.
  // We remove the 'id' field from the data we're saving to avoid storing it twice.
  delete firestoreSafeExpenses.id;


  try {
    // 2. Build the NEW Document Reference
    // The path now targets a new document inside a 'Expenses' subcollection.
    // Path: Users/{uid}/Expenses/{newExpenses.id}
    const expensesDocRef = doc(db, "Users", user.uid, "Expenses", newExpenses.id);


    // 3. Save the document using setDoc
    // This single command creates a new document with the specified ID.
    // It's much simpler than checking for existence and using arrayUnion.
    await setDoc(expensesDocRef, firestoreSafeExpenses);


    console.log(`✅ New expenses document created with ID: ${newExpenses.id}`);


  } catch (e) {
    console.error("Error adding expenses document:", e);
  }
}

async function getSavingsFromDB() {
  // 1. Get the current user
  const user = getAuth(app).currentUser;
  if (!user) {
    console.log("No user is signed in. Cannot fetch savings.");
    return []; // Return an empty array if no user
  }

  const savingsArray = [];
  try {
    // 2. Create a reference to the user's "Savings" subcollection
    const savingsCollectionRef = collection(db, "Users", user.uid, "Savings");

    // 3. Execute the query to get all documents
    const querySnapshot = await getDocs(savingsCollectionRef);

    // 4. Loop through each document and create a Savings object
    querySnapshot.forEach((doc) => {
      // Get the data from the document
      const data = doc.data();

      let dateFromDB;

      if (data.date && typeof data.date.toDate === 'function') {
          // If it's a Firestore Timestamp, convert it
          dateFromDB = data.date.toDate();
      } else {
          // Otherwise, it's likely a string, so create a Date from it
          dateFromDB = new Date(data.date);
      }

      
      // Create a new Savings instance by combining the doc ID and its data
      const savingsItem = new Savings({
        id: doc.id,        // The document's ID
        name: data.name,
        amount: data.amount,
        date: dateFromDB,   // Assumes 'date' is a Firestore Timestamp or compatible type
        // The constructor will handle setting the 'type' property
      });
      
      savingsArray.push(savingsItem);
    });

    console.log("Successfully fetched and processed savings data.");
    return savingsArray;

  } catch (error) {
    console.error("Error fetching savings documents: ", error);
    return []; // Return an empty array in case of an error
  }
}

async function getExpensesFromDB() {
  // 1. Get the current user
  const user = getAuth(app).currentUser;
  if (!user) {
    console.log("No user is signed in. Cannot fetch expenses.");
    return []; // Return an empty array if no user
  }


  const expensesArray = [];
  try {
    // 2. Create a reference to the user's "Expenses" subcollection
    const expensesCollectionRef = collection(db, "Users", user.uid, "Expenses");


    // 3. Execute the query to get all documents
    const querySnapshot = await getDocs(expensesCollectionRef);


    // 4. Loop through each document and create a Expenses object
    querySnapshot.forEach((doc) => {
      // Get the data from the document
      const data = doc.data();


      let dateFromDB;


      if (data.date && typeof data.date.toDate === 'function') {
          // If it's a Firestore Timestamp, convert it
          dateFromDB = data.date.toDate();
      } else {
          // Otherwise, it's likely a string, so create a Date from it
          dateFromDB = new Date(data.date);
      }


     
      // Create a new Expenses instance by combining the doc ID and its data
      const expensesItem = new Expenses({
        id: doc.id,        // The document's ID
        name: data.name,
        amount: data.amount,
        date: dateFromDB,   // Assumes 'date' is a Firestore Timestamp or compatible type
        // The constructor will handle setting the 'type' property
      });
     
      expensesArray.push(expensesItem);
    });


    console.log("Successfully fetched and processed expenses data.");
    return expensesArray;


  } catch (error) {
    console.error("Error fetching expenses documents: ", error);
    return []; // Return an empty array in case of an error
  }
}

function addSavingsToArr(newSavings) {
  let found = false;
  for(let i = 0; i < savingsArr.length; i++) {
    if(new Date(newSavings.date) < new Date(savingsArr[i].date)) {
      savingsArr.splice(i, 0, newSavings)
      found = true;
      break;
    }
  }
  if(!found) {
    savingsArr.push(newSavings);
  }


  console.log("Adding savings to cloud database...");
  try {

    addSavingsToDB(newSavings);

  } catch(error) {
    console.log("Error: ");
    console.log(error);
  }
  console.log("Process completed.")

}

function addExpensesToArr(newExpenses) {
  let found = false;
  for(let i = 0; i < expensesArr.length; i++) {
    if(new Date(newExpenses.date) < new Date(expensesArr[i].date)) {
      expensesArr.splice(i, 0, newExpenses)
      found = true;
      break;
    }
  }
  if(!found) {
    expensesArr.push(newExpenses);
  }




  console.log("Adding expenses to cloud database...");
  try {


    addExpensesToDB(newExpenses);


    console.log("successully added");
  } catch(error) {
    console.log("Error: ");
    console.log(error);
  }
  console.log("Process completed.")


}

function updateSummaryContent(minDate, maxDate) {
  let options = [];
  for(let i = 0; i < savingsArr.length; i++) {
    options.push(savingsArr[i]);
  }
  for(let i = 0; i < expensesArr.length; i++) {
    options.push(expensesArr[i])
  }
  options.sort( (a, b) => {
    return new Date(b.date) - new Date(a.date);
  })

  let listArea = document.getElementById("summaryContent");
  listArea.innerHTML = "";

  let total = 0;
  let counter = 0;

  // ✅ FIX #1: Convert filter strings to Date objects ONCE before the loop
  const minDateObj = new Date(minDate);
  const maxDateObj = new Date(maxDate);

  // ✅ FIX #2: Adjust the max date to include the ENTIRE day
  // This prevents items on the last day from being excluded.
  maxDateObj.setHours(23, 59, 59, 999);

  for(let i = options.length - 1; i >= 0; i--) {

    const itemDate = options[i].date;

    if(itemDate >= minDateObj && itemDate <= maxDateObj) {

      let div = document.createElement("div");
      div.classList.add("entry");
      

      let title = document.createElement("h3");
      title.innerHTML = options[i].name;
      

      let amount = document.createElement("h3");
      if(options[i].type === "savings") {
        amount.innerHTML = "+" + options[i].amount;
        total += parseFloat(options[i].amount);
      } else {
        amount.innerHTML = "-" + options[i].amount;
        total -= parseFloat(options[i].amount);
      }

      const dateFormat = {
        weekday: 'short', // "Thu"
        year: 'numeric',    // "2025"
        month: 'short',     // "Oct"
        day: 'numeric'      // "2"
      };
  
      let date = document.createElement("p");
      date.innerHTML = options[i].date.toLocaleDateString('en-US', dateFormat);

      // Create a container for the name and amount in one line (flex container)
      let titleAmountContainer = document.createElement("div");
      titleAmountContainer.classList.add("title-amount-container");
      if(options[i].type === "savings") {
        titleAmountContainer.classList.add("savingsItem");
      } else {
        titleAmountContainer.classList.add("expensesItem");
      }
      
      // Append name and amount to this container
      titleAmountContainer.appendChild(title);
      titleAmountContainer.appendChild(amount);

      div.appendChild(titleAmountContainer);
      div.appendChild(date);

      listArea.appendChild(div);
    }
    counter++;
  }

  listArea.scrollTop = listArea.scrollHeight;

  let totalDisplay = document.getElementById("summaryTotalContent");
  totalDisplay.innerHTML = "";
  if(total >= 0) {
    totalDisplay.innerHTML = "+" + total;
    totalDisplay.classList.remove("expensesTotalSummaryContent");
    totalDisplay.classList.add("savingsTotalSummaryContent");
  } else {
    totalDisplay.innerHTML = total;
    totalDisplay.classList.remove("savingsTotalSummaryContent");
    totalDisplay.classList.add("expensesTotalSummaryContent");
  }

}

function setInitialDateFilter() {
  const filterByDateButton = document.getElementById("filterByDateButton");
  const minDate = document.getElementById("minDate");
  const maxDate = document.getElementById("maxDate");

  const today = new Date();
  const maxYyyy = today.getFullYear();
  const maxMm = String(today.getMonth() + 1).padStart(2, '0'); // Months are zero-based
  const maxDd = String(today.getDate()).padStart(2, '0');

  const formattedToday = `${maxYyyy}-${maxMm}-${maxDd}`;
  maxDate.value = formattedToday;
  
  // Get date 7 days ago
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  // Format 7-days-ago date
  const minYyyy = sevenDaysAgo.getFullYear();
  const minMm = String(sevenDaysAgo.getMonth() + 1).padStart(2, '0');
  const minDd = String(sevenDaysAgo.getDate()).padStart(2, '0');
  const formattedMinDate = `${minYyyy}-${minMm}-${minDd}`;
  minDate.value = formattedMinDate;

  filterByDateButton.addEventListener("click", () => {
    const minDate = document.getElementById("minDate").value;
    const maxDate = document.getElementById("maxDate").value;
    updateSummaryContent(minDate, maxDate);
  })
}

async function deleteSavingsFromDB(id) {
  const user = getAuth(app).currentUser;
  if (!user) {
    console.error("No user is signed in.");
    return;
  }

  try {
    const savingsDocRef = doc(db, "Users", user.uid, "Savings", id);
    await deleteDoc(savingsDocRef);
    console.log(`Deleted savings with ID: ${id} from Firestore`);
  } catch (error) {
    console.error("Error deleting savings:", error);
  }
}

async function deleteExpensesFromDB(id) {
  const user = getAuth(app).currentUser;
  if (!user) {
    console.error("No user is signed in.");
    return;
  }


  try {
    const expensesDocRef = doc(db, "Users", user.uid, "Expenses", id);
    await deleteDoc(expensesDocRef);
    console.log(`Deleted expenses with ID: ${id} from Firestore`);
  } catch (error) {
    console.error("Error deleting expenses:", error);
  }
}