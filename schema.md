# Google Sheets Schema

Please create a Google Sheet with the following 3 tabs exactly as named, and add the columns in row 1 for each tab.

## 1. Tab Name: `Users`
| A | B | C | D |
|---|---|---|---|
| RoomID | Username | Password | Role |
*(Role can be `admin` or `user`)*

## 2. Tab Name: `Inventory`
| A | B | C | D | E | F |
|---|---|---|---|---|---|
| ItemID | ItemName | TotalQuantity | BorrowedQuantity | UsedQuantity | RemainingQuantity |

## 3. Tab Name: `Transactions`
| A | B | C | D | E | F | G | H | I | J |
|---|---|---|---|---|---|---|---|---|---|
| TransactionID | Timestamp | RoomID | Username | Type | ItemName | Quantity | Status | Approver | ReturnDate |
*(Type: `ยืม-คืน` or `เบิกขาด`)*
*(Status: `รออนุมัติ`, `อนุมัติแล้ว`, `ไม่อนุมัติ`, `คืนแล้ว`)*
