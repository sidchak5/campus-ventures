import Common "common";

module {
  public type BookCondition = {
    #new_;
    #good;
    #fair;
    #poor;
  };

  public type BookAvailability = {
    #available;
    #reserved;
    #checkedOut;
  };

  public type Book = {
    id : Common.ItemId;
    title : Text;
    author : Text;
    isbn : Text;
    condition : BookCondition;
    sellerId : Common.UserId;
    reservedBy : ?Common.UserId;
    availability : BookAvailability;
    dueDate : ?Text;
    price : Float;
    createdAt : Common.Timestamp;
  };
};
