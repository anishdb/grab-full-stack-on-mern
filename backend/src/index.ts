import dotenv from "dotenv";
import app from "./app";
import connectDB from "./db/connect_db";

dotenv.config(
    {
        path: "./.env"
    }
);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}).catch((error) => {
    console.log("MONGO db connection failed !!! ", error);
});
