import Common "common";

module {
  public type ProductCategory = {
    #general;
    #books;
    #food;
    #services;
    #lostFound;
  };

  public type Product = {
    id : Common.ItemId;
    title : Text;
    description : Text;
    price : Float;
    category : ProductCategory;
    sellerId : Common.UserId;
    imageUrl : Text;
    condition : Text;
    available : Bool;
    createdAt : Common.Timestamp;
  };
};
