import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import UserTypes "../types/users";
import CoinTypes "../types/coins";
import Common "../types/common";
import UsersLib "../lib/users";
import CoinsLib "../lib/coins";

mixin (users : UsersLib.UserMap, coinTxs : CoinsLib.CoinTxMap) {
  var _userCounter : Nat = 0;

  public shared ({ caller }) func registerUser(name : Text, role : UserTypes.UserRole) : async UserTypes.User {
    // Idempotent — return existing user if already registered
    switch (users.get(caller)) {
      case (?existing) existing;
      case null {
        let user = UsersLib.registerUser(users, caller, name, role);
        // Record coin transaction for first login
        _userCounter += 1;
        let txId = "u-" # caller.toText() # "-" # debug_show(_userCounter);
        let tx : CoinTypes.CoinTx = {
          id = txId;
          userId = caller;
          action = #login;
          amount = 2;
          timestamp = Time.now();
          refId = "";
        };
        ignore CoinsLib.addCoinTx(coinTxs, users, tx);
        user;
      };
    };
  };

  public query func getUser(id : Common.UserId) : async ?UserTypes.User {
    UsersLib.getUser(users, id);
  };

  public shared ({ caller }) func updateUser(name : Text, bio : Text, skills : Text) : async ?UserTypes.User {
    UsersLib.updateUser(users, caller, name, bio, skills);
  };

  public query func getAllUsers() : async [UserTypes.User] {
    UsersLib.getAllUsers(users);
  };

  public shared ({ caller }) func dailyLogin() : async Nat {
    switch (users.get(caller)) {
      case null Runtime.trap("User not registered");
      case (?_) {
        let prevBalance = UsersLib.getUserBalance(users, caller);
        let newBalance = UsersLib.dailyLogin(users, caller);
        // Only record tx if coins were actually awarded
        if (newBalance > prevBalance) {
          _userCounter += 1;
          let txId = "dl-" # caller.toText() # "-" # debug_show(_userCounter);
          let tx : CoinTypes.CoinTx = {
            id = txId;
            userId = caller;
            action = #login;
            amount = 2;
            timestamp = Time.now();
            refId = "";
          };
          ignore CoinsLib.addCoinTx(coinTxs, users, tx);
        };
        newBalance;
      };
    };
  };

  public query ({ caller }) func isVerified() : async Bool {
    switch (users.get(caller)) {
      case null false;
      case (?u) u.verified;
    };
  };

  public query ({ caller }) func getUserRole() : async ?UserTypes.UserRole {
    switch (users.get(caller)) {
      case null null;
      case (?u) ?u.role;
    };
  };

  public shared ({ caller }) func verifyUser(userId : Common.UserId) : async Bool {
    let callerUser = switch (users.get(caller)) {
      case null Runtime.trap("Not registered");
      case (?u) u;
    };
    if (callerUser.role != #society) {
      Runtime.trap("Only society accounts can verify users");
    };
    UsersLib.verifyUser(users, userId);
  };

  public query func getUserProfile(userId : Common.UserId) : async ?UserTypes.User {
    UsersLib.getUser(users, userId);
  };
};
