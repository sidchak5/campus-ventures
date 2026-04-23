import Common "common";

module {
  public type Mentor = {
    id : Common.ItemId;
    userId : Common.UserId;
    subject : Text;
    rate : Float;
    availability : Text;
    bio : Text;
    createdAt : Common.Timestamp;
  };
};
