import Map "mo:core/Map";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Principal "mo:core/Principal";
import Types "../types/users";
import Common "../types/common";

module {
  public type UserMap = Map.Map<Common.UserId, Types.User>;

  public func registerUser(
    users : UserMap,
    id : Common.UserId,
    name : Text,
    role : Types.UserRole,
  ) : Types.User {
    let now = Time.now();
    let user : Types.User = {
      id;
      name;
      role;
      coinBalance = 2; // first login bonus
      verified = false;
      bio = "";
      skills = "";
      createdAt = now;
      lastLogin = now;
    };
    users.add(id, user);
    user;
  };

  public func getUser(users : UserMap, id : Common.UserId) : ?Types.User {
    users.get(id);
  };

  public func updateUser(
    users : UserMap,
    id : Common.UserId,
    name : Text,
    bio : Text,
    skills : Text,
  ) : ?Types.User {
    switch (users.get(id)) {
      case null null;
      case (?existing) {
        let updated = { existing with name; bio; skills };
        users.add(id, updated);
        ?updated;
      };
    };
  };

  public func getAllUsers(users : UserMap) : [Types.User] {
    users.values().toArray();
  };

  // Returns the new balance after awarding coins; also updates lastLogin
  public func dailyLogin(users : UserMap, id : Common.UserId) : Nat {
    switch (users.get(id)) {
      case null 0;
      case (?user) {
        let now = Time.now();
        let oneDayNs : Int = 86_400_000_000_000;
        let newBalance = if (now - user.lastLogin > oneDayNs) {
          user.coinBalance + 2;
        } else {
          user.coinBalance;
        };
        let updated = { user with coinBalance = newBalance; lastLogin = now };
        users.add(id, updated);
        newBalance;
      };
    };
  };

  // Award coins to a user — used internally across domains
  public func awardCoins(users : UserMap, id : Common.UserId, amount : Nat) {
    switch (users.get(id)) {
      case null {};
      case (?user) {
        users.add(id, { user with coinBalance = user.coinBalance + amount });
      };
    };
  };

  public func verifyUser(users : UserMap, id : Common.UserId) : Bool {
    switch (users.get(id)) {
      case null false;
      case (?user) {
        users.add(id, { user with verified = true });
        true;
      };
    };
  };

  public func getUserBalance(users : UserMap, id : Common.UserId) : Nat {
    switch (users.get(id)) {
      case null 0;
      case (?u) u.coinBalance;
    };
  };
};
