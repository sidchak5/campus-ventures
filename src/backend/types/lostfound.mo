import Common "common";

module {
  public type LostFoundType = {
    #lost;
    #found;
  };

  public type LostFoundStatus = {
    #open;
    #resolved;
  };

  public type LostFoundItem = {
    id : Common.ItemId;
    userId : Common.UserId;
    title : Text;
    description : Text;
    location : Text;
    date : Text;
    itemType : LostFoundType;
    status : LostFoundStatus;
    claimedBy : ?Common.UserId;
    createdAt : Common.Timestamp;
  };
};
