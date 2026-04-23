import Common "common";

module {
  public type UserRole = {
    #student;
    #seller;
    #society;
  };

  public type User = {
    id : Common.UserId;
    name : Text;
    role : UserRole;
    coinBalance : Nat;
    verified : Bool;
    bio : Text;
    skills : Text;
    createdAt : Common.Timestamp;
    lastLogin : Common.Timestamp;
  };
};
