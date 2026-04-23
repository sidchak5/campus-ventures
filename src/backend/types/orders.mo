import Common "common";

module {
  public type OrderStatus = {
    #pending;
    #preparing;
    #ready;
    #completed;
  };

  public type OrderItem = {
    itemId : Common.ItemId;
    name : Text;
    quantity : Nat;
    price : Float;
  };

  public type Order = {
    id : Common.ItemId;
    userId : Common.UserId;
    items : [OrderItem];
    total : Float;
    status : OrderStatus;
    deliveryAddress : Text;
    phone : Text;
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
  };
};
