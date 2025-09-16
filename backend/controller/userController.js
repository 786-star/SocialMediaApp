const HttpError = require("../models/errorModel");
const UserModel = require("../models/userModel");
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const uuid = require("uuid").v4;
const fs = require("fs");
const path = require("path");
const cloudinary = require("../utils/cloudinary")

// Register User
// POST : api/users/register
// UNPROTECTED
const registerUser = async (req, res, next) => {
    try {
        const { fullName, email, password, confirmPassword } = req.body;
        if (!fullName || !email || !password || !confirmPassword) {
            return next(new HttpError("Fill in the all fields", 422))
        }
        //  make the email lowercase 
        const lowerCaseEmail = email.toLowerCase();
        const emailExists = await UserModel.findOne({ email: lowerCaseEmail });
        if (emailExists) {
            return next(new HttpError("Email Already exists", 422))
        }
        // check if password and confirm password match
        if (password != confirmPassword) {
            return next(new HttpError("Password do not match", 422))
        }
        if (password.length < 6) {
            return next(new HttpError("Password should be at least 6 Characters"))
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPasword = await bcrypt.hash(password, salt);
        const newUser = await UserModel.create({ fullName, email: lowerCaseEmail, password: hashedPasword })
        res.json(newUser).status(201)
    } catch (error) {
        return next(new HttpError(error));
    }
}

// POST : api/users/login
// UNPROTECTED
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return next(new HttpError("Fill in all fields", 422));
    }

    const lowerCaseEmail = email.toLowerCase();
    const user = await UserModel.findOne({ email: lowerCaseEmail });

    if (!user) {
      return next(new HttpError("Invalid Credentials", 422));
    }

    const comparePass = await bcrypt.compare(password, user.password);
    if (!comparePass) {
      return next(new HttpError("Invalid Credentials", 422));
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "5h",
    });

    res.status(200).json({
      token,
      _id: user._id,
      profilePhoto: user.profilePhoto,
    });
  } catch (error) {
    return next(new HttpError(error.message || "Something went wrong", 500));
  }
};

// GET : api/users/getuser/:id
// PROTECTED
const getUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        const user = await UserModel.findById(id).select("-password");
        if (!user) {
            return next(new HttpError("User Not Found", 422))
        }
        res.json(user).status(200)
        console.log(user)
    } catch (error) {
        return next(new HttpError(error))
    }
}

// GET : api/users/getusers
// PROTECTED
const getUsers = async (req, res, next) => {
    try {
        const users = await UserModel.find().limit(10).sort({ createdAt: -1 });
        res.json(users)
    } catch (error) {
        return next(new HttpError(error))
    }
}

// PATCH : api/users/edit
// PROTECTED
const editUser = async (req, res, next) => {
    try {
        const { fullName, bio } = req.body;
        const editedUser = await UserModel.findByIdAndUpdate(req.user.id, { fullName, bio }, { new: true });
        res.json(editedUser).status(200)
    } catch (error) {
        return next(new HttpError(error))
    }
}

// PATCH : api/users/:id/follow-unfollow
// PROTECTED
const followunfollowUser = async (req, res, next) => {
    try {
        const userToFollowId = req.params.id;
        const currentUserId = req.user.id;
        
        if (req.user.id == userToFollowId) {
            return next(new HttpError("You can't follow/unfollow yourself", 422));
        }


        const currentUser = await UserModel.findById(currentUserId);
        const isFollowing = currentUser?.following?.includes(userToFollowId);

        if (!isFollowing) {
            const updatedUser = await UserModel.findByIdAndUpdate(
                userToFollowId,
                { $push: { followers: currentUserId } },
                { new: true }
            );
            await UserModel.findByIdAndUpdate(
                currentUserId,
                { $push: { following: userToFollowId } },
                { new: true }
            );
            res.json(updatedUser);
        } else {
            const updatedUser = await UserModel.findByIdAndUpdate(
                userToFollowId,
                { $pull: { followers: currentUserId } },
                { new: true }
            );
            await UserModel.findByIdAndUpdate(
                currentUserId,
                { $pull: { following: userToFollowId } },
                { new: true }
            );
            res.json(updatedUser);
        }
    } catch (error) {
        return next(new HttpError(error.message));
    }
};

// PATCH : api/users/avatar
// PROTECTED
const changeUserAvatar = async (req, res, next) => {
    try {
        if (!req.files || !req.files.avatar) {
            return next(new HttpError("Please choose an image", 422));
        }
        const { avatar } = req.files;
        // check file size 
        if (avatar.size > 5000000) {
            return next(new HttpError("Profile picture too big, Should be less then 500kb"))
        }

        let fileName = avatar.name;
        let splittedFilename = fileName.split(".")
        let newFilename = splittedFilename[0] + uuid() + "." + splittedFilename[splittedFilename.length - 1]
        avatar.mv(path.join(__dirname, "..", "uploads", newFilename), async (err) => {
            if (err) {
                return next(new HttpError(err))
            }
            //   store image on cloudinary 
            const result = await cloudinary.uploader.upload(path.join(__dirname, "..", "uploads", newFilename),
                { resource_type: "image" });
            if (!result.secure_url) {
                return next(new HttpError("Cloudn't upload image to cloudinary", 422))
            }
            const updatedUser = await UserModel.findByIdAndUpdate(req.user.id, { profilePhoto: result?.secure_url },
                { new: true })
            res.json(updatedUser).status(200)

        })
    } catch (error) {
        return next(new HttpError(error))
    }
}

module.exports = { registerUser, loginUser, getUser, getUsers, editUser, followunfollowUser, changeUserAvatar }