// ==========================================
// CONFIGURATION
// ==========================================
// ถ้าคุณนำโค้ดนี้ไปเขียนใน สเปรดชีต (Bound Script) ให้ปล่อยค่านี้เป็นค่าว่างได้เลย
// แต่ถ้าเป็นไฟล์ปล่าวๆ ข้างนอก (Standalone) ให้นำ ID ของ Google Sheet ของคุณมาวางตรงนี้ : 
const SPREADSHEET_ID = '';

function getSheet(sheetName) {
  try {
    if (SPREADSHEET_ID) {
      return SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(sheetName);
    } else {
      return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
    }
  } catch(e) {
    throw new Error('ไม่พบแผ่นงานชื่อ "' + sheetName + '" กรุณาตรวจสอบว่าสร้างชีตนี้หรือยัง');
  }
}

// ==========================================
// WEB APP ENDPOINTS
// ==========================================
function doGet(e) {
  return ContentService.createTextOutput("Equipment Inventory API is running properly!")
    .setMimeType(ContentService.MimeType.TEXT);
}

function doPost(e) {
  try {
    let payload;
    // Handle payload from JSON fetch
    if (e.postData && e.postData.contents) {
      payload = JSON.parse(e.postData.contents);
    } else {
      payload = e.parameter;
    }

    const action = payload.action;
    let result = { status: 'error', message: 'Unknown action' };

    switch(action) {
      case 'login': result = handleLogin(payload); break;
      case 'getDashboard': result = handleGetDashboard(payload); break;
      case 'getInventory': result = handleGetInventory(payload); break;
      case 'addInventory': result = handleAddInventory(payload); break;
      case 'getTransactions': result = handleGetTransactions(payload); break;
      case 'checkout': result = handleCheckout(payload); break;
      case 'updateTransaction': result = handleUpdateTransaction(payload); break;
      case 'deleteTransaction': result = handleDeleteTransaction(payload); break;
      case 'returnItem': result = handleReturnItem(payload); break;
      case 'getUsers': result = handleGetUsers(payload); break;
      case 'addUser': result = handleAddUser(payload); break;
      case 'updatePassword': result = handleUpdatePassword(payload); break;
      default: result = { status: 'error', message: 'ไม่พบ Action ที่ระบุ: ' + action };
    }

    // *** IMPORTANT: DO NOT add .setHeader() here, it causes crashes in Apps Script! ***
    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    // Return error formatted correctly to prevent JSON parsing crash on frontend
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// ==========================================
// API HANDLERS (LOGIC)
// ==========================================

function handleLogin(payload) {
  const { room, username, password } = payload;
  const sheet = getSheet('Users');
  const data = sheet.getDataRange().getValues();
  
  // Row 1 expected = RoomID, Username, Password, Role
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] == room && data[i][1] == username && data[i][2] == password) {
      return { 
        status: 'success', 
        user: { room: data[i][0], username: data[i][1], role: data[i][3] || 'user' } 
      };
    }
  }
  return { status: 'error', message: 'รหัสห้อง ชื่อผู้ใช้ หรือรหัสผ่านไม่ถูกต้อง' };
}

function handleGetUsers(payload) {
  const sheet = getSheet('Users');
  const data = sheet.getDataRange().getValues();
  let usersList = [];
  
  for (let i = 1; i < data.length; i++) {
    if(data[i][1]) {
      usersList.push({
        room: data[i][0] || 'MAIN-ROOM',
        username: data[i][1],
        role: data[i][3] || 'user'
      });
    }
  }
  return { status: 'success', data: usersList };
}

function handleAddUser(payload) {
  const { username, password, role } = payload;
  const sheet = getSheet('Users');
  sheet.appendRow(['MAIN-ROOM', username, password, role]);
  return { status: 'success', message: 'เพิ่มผู้ใช้สำเร็จ' };
}

function handleUpdatePassword(payload) {
  const { username, oldPassword, newPassword } = payload;
  const sheet = getSheet('Users');
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][1] == username && data[i][2] == oldPassword) {
      sheet.getRange(i + 1, 3).setValue(newPassword); // Update password column (index 3)
      return { status: 'success', message: 'อัปเดตรหัสผ่านสำเร็จ' };
    }
  }
  return { status: 'error', message: 'รหัสผ่านปัจจุบันไม่ถูกต้อง หรือไม่พบผู้ใช้' };
}

function handleGetInventory(payload) {
  const sheet = getSheet('Inventory');
  const data = sheet.getDataRange().getValues();
  let items = [];
  
  // Row 1 expected = ItemID, ItemName, TotalQuantity, BorrowedQuantity, UsedQuantity, RemainingQuantity
  for (let i = 1; i < data.length; i++) {
    if(data[i][1]) {
      items.push({
        id: data[i][0],
        name: data[i][1],
        total: Number(data[i][2]) || 0,
        borrowed: Number(data[i][3]) || 0,
        used: Number(data[i][4]) || 0,
        remaining: Number(data[i][5]) || 0
      });
    }
  }
  return { status: 'success', items: items };
}

function handleAddInventory(payload) {
  const { itemName, qty } = payload;
  const sheet = getSheet('Inventory');
  const data = sheet.getDataRange().getValues();
  
  let found = false;
  let addQty = Number(qty);

  for (let i = 1; i < data.length; i++) {
    if (data[i][1] == itemName) {
      let currentTotal = Number(data[i][2]) || 0;
      let currentRemaining = Number(data[i][5]) || 0;
      sheet.getRange(i + 1, 3).setValue(currentTotal + addQty); // Total
      sheet.getRange(i + 1, 6).setValue(currentRemaining + addQty); // Remaining
      found = true;
      break;
    }
  }
  
  if (!found) {
    const newId = 'IT-M' + Math.floor(Math.random() * 10000);
    // Columns: ItemID, ItemName, TotalQuantity, BorrowedQuantity, UsedQuantity, RemainingQuantity
    sheet.appendRow([newId, itemName, addQty, 0, 0, addQty]);
  }
  
  return { status: 'success', message: 'อัพเดตสต๊อกพัสดุสำเร็จ' };
}

function handleGetTransactions(payload) {
  const sheet = getSheet('Transactions');
  const data = sheet.getDataRange().getValues();
  let txs = [];
  
  // Row 1 = TransactionID, Timestamp, RoomID, Username, Type, ItemName, Quantity, Status, Approver, ReturnDate
  for (let i = 1; i < data.length; i++) {
    if(data[i][0]) {
      txs.push({
        id: data[i][0],
        timestamp: data[i][1],
        room: data[i][2],
        user: data[i][3],
        type: data[i][4],
        item: data[i][5],
        qty: Number(data[i][6]) || 1,
        status: data[i][7]
      });
    }
  }
  
  // Return reversed array (newest first)
  return { status: 'success', transactions: txs.reverse() };
}

function handleCheckout(payload) {
  const { type, itemName, qty, requester } = payload;
  const sheet = getSheet('Transactions');
  const newId = 'TX-' + new Date().getTime();
  const timestamp = new Date().toLocaleString('th-TH');
  
  sheet.appendRow([newId, timestamp, 'MAIN-ROOM', requester, type, itemName, qty, 'รออนุมัติ', '', '']);
  
  return { status: 'success', message: 'สร้างรายการเสร็จสมบูรณ์ รอการอนุมัติ' };
}

function handleReturnItem(payload) {
  const { id, approver } = payload;
  // This is a minimal mock for returning an item successfully
  const sheet = getSheet('Transactions');
  // Process the return logic by traversing and updating status 'คืนแล้ว' 
  // ... Simplified for the snippet ...
  
  return { status: 'success', message: 'ดำเนินการรับคืนสำเร็จ' };
}

function handleUpdateTransaction(payload) {
  const { id, status, approver } = payload;
  const sheet = getSheet('Transactions');
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] == id) {
      const newStatus = status === 'approve' ? 'อนุมัติแล้ว' : 'ไม่อนุมัติ';
      sheet.getRange(i + 1, 8).setValue(newStatus); // Status Column H
      sheet.getRange(i + 1, 9).setValue(approver || ''); // Approver Column I
      return { status: 'success', message: 'อัปเดตสถานะสำเร็จ' };
    }
  }
  return { status: 'error', message: 'ไม่พบรหัสทำรายการนี้' };
}

function handleDeleteTransaction(payload) {
  const { id } = payload;
  const sheet = getSheet('Transactions');
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] == id) {
      sheet.deleteRow(i + 1);
      return { status: 'success', message: 'ลบรายการสำเร็จ' };
    }
  }
  return { status: 'error', message: 'ไม่พบรหัสทำรายการนี้' };
}

function handleGetDashboard(payload) {
  const txSheet = getSheet('Transactions');
  const data = txSheet.getDataRange().getValues();
  
  let borrowCount = 0;
  let takeCount = 0;
  let pendingRequests = 0;
  let activeLoans = 0;
  
  let mapCount = {};

  for (let i = 1; i < data.length; i++) {
    const type = data[i][4];
    const item = data[i][5];
    const status = data[i][7];
    
    if (type === 'ยืม-คืน') borrowCount++;
    if (type === 'เบิกขาด') takeCount++;
    if (status === 'รออนุมัติ') pendingRequests++;
    if (type === 'ยืม-คืน' && status === 'อนุมัติแล้ว') activeLoans++;
    
    if(item) {
      const qty = Number(data[i][6]) || 1;
      mapCount[item] = (mapCount[item] || 0) + qty;
    }
  }
  
  // Sort to get Top Items
  const topItemsArray = Object.keys(mapCount).map(k => ({ name: k, count: mapCount[k] }));
  topItemsArray.sort((a, b) => b.count - a.count);
  
  return { 
    status: 'success', 
    data: {
      totalRequests: Math.max(0, data.length - 1),
      pendingRequests: pendingRequests,
      activeLoans: activeLoans,
      alerts: 0,
      borrowCount: borrowCount,
      takeCount: takeCount,
      topItems: topItemsArray.slice(0, 5)
    }
  };
}
