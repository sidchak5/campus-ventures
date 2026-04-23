import Map "mo:core/Map";
import List "mo:core/List";
import Types "../types/books";
import Common "../types/common";

module {
  public type BookMap = Map.Map<Common.ItemId, Types.Book>;

  public func addBook(
    books : BookMap,
    id : Common.ItemId,
    title : Text,
    author : Text,
    isbn : Text,
    condition : Types.BookCondition,
    sellerId : Common.UserId,
    price : Float,
    createdAt : Common.Timestamp,
  ) : Types.Book {
    let book : Types.Book = {
      id;
      title;
      author;
      isbn;
      condition;
      sellerId;
      reservedBy = null;
      availability = #available;
      dueDate = null;
      price;
      createdAt;
    };
    books.add(id, book);
    book;
  };

  public func getBook(books : BookMap, id : Common.ItemId) : ?Types.Book {
    books.get(id);
  };

  public func getAllBooks(books : BookMap) : [Types.Book] {
    let result = List.empty<Types.Book>();
    for ((_, b) in books.entries()) {
      result.add(b);
    };
    result.toArray();
  };

  public func searchBooks(books : BookMap, searchTerm : Text) : [Types.Book] {
    let q = searchTerm.toLower();
    let result = List.empty<Types.Book>();
    for ((_, b) in books.entries()) {
      if (
        b.title.toLower().contains(#text q) or
        b.author.toLower().contains(#text q) or
        b.isbn.toLower().contains(#text q)
      ) {
        result.add(b);
      };
    };
    result.toArray();
  };

  public func reserveBook(
    books : BookMap,
    id : Common.ItemId,
    userId : Common.UserId,
    dueDate : Text,
  ) : ?Types.Book {
    switch (books.get(id)) {
      case null null;
      case (?existing) {
        if (existing.availability != #available) return null;
        let updated = {
          existing with
          reservedBy = ?userId;
          availability = #reserved;
          dueDate = ?dueDate;
        };
        books.add(id, updated);
        ?updated;
      };
    };
  };

  public func returnBook(books : BookMap, id : Common.ItemId) : ?Types.Book {
    switch (books.get(id)) {
      case null null;
      case (?existing) {
        let updated = {
          existing with
          reservedBy = null;
          availability = #available;
          dueDate = null;
        };
        books.add(id, updated);
        ?updated;
      };
    };
  };
};
