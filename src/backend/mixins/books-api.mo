import Time "mo:core/Time";
import BookTypes "../types/books";
import CoinTypes "../types/coins";
import Common "../types/common";
import BooksLib "../lib/books";
import UsersLib "../lib/users";
import CoinsLib "../lib/coins";
import NotifsLib "../lib/notifications";
import NotifTypes "../types/notifications";

mixin (
  books : BooksLib.BookMap,
  users : UsersLib.UserMap,
  coinTxs : CoinsLib.CoinTxMap,
  notifications : NotifsLib.NotificationMap,
) {

  func booksMakeId(prefix : Text, ts : Int) : Common.ItemId {
    prefix # "-" # ts.toText();
  };

  func booksAwardCoins(userId : Common.UserId, action : CoinTypes.CoinAction, amount : Int, refId : Text) {
    let ts = Time.now();
    let txId = booksMakeId("coin", ts) # "-" # userId.toText();
    let tx : CoinTypes.CoinTx = { id = txId; userId; action; amount; timestamp = ts; refId };
    ignore CoinsLib.addCoinTx(coinTxs, users, tx);
  };

  public shared ({ caller }) func addBook(
    title : Text,
    author : Text,
    isbn : Text,
    condition : BookTypes.BookCondition,
    price : Float,
  ) : async BookTypes.Book {
    let ts = Time.now();
    let id = booksMakeId("book", ts) # "-" # caller.toText();
    BooksLib.addBook(books, id, title, author, isbn, condition, caller, price, ts);
  };

  public query func getBook(id : Common.ItemId) : async ?BookTypes.Book {
    BooksLib.getBook(books, id);
  };

  public query func getAllBooks() : async [BookTypes.Book] {
    BooksLib.getAllBooks(books);
  };

  public query func searchBooks(searchTerm : Text) : async [BookTypes.Book] {
    BooksLib.searchBooks(books, searchTerm);
  };

  public shared ({ caller }) func reserveBook(id : Common.ItemId) : async ?BookTypes.Book {
    let ts = Time.now();
    // Approximate due date as 14 days from now (in nanoseconds: 14 * 24 * 3600 * 1_000_000_000)
    let dueNs : Int = ts + 14 * 24 * 3600 * 1_000_000_000;
    let dueDate = "Due: " # dueNs.toText();
    switch (BooksLib.reserveBook(books, id, caller, dueDate)) {
      case null null;
      case (?book) {
        booksAwardCoins(caller, #bookReserve, 3, id);
        ?book;
      };
    };
  };

  public shared ({ caller }) func returnBook(id : Common.ItemId) : async ?BookTypes.Book {
    switch (BooksLib.returnBook(books, id)) {
      case null null;
      case (?book) {
        booksAwardCoins(caller, #bookReturn, 1, id);
        ?book;
      };
    };
  };
};
