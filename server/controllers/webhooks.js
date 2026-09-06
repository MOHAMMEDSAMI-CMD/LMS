// import { Webhook } from "svix";
// import User from "../models/User.js";
// import Stripe from "stripe";
// import Purchase from "../models/Purchase.js";
// import Course from "../models/Course.js";


// // API Controller Function to Manage Clerk User with database

// export const clerkWebhooks = async (req, res) => {
//   try {
//     const whook = new Webhook(process.env.CLERK_WEBHOOK_SECRET)

//     await whook.verify(JSON.stringify(req.body), {
//       "svix-id": req.headers["svix-id"],
//       "svix-timestamp": req.headers["svix-timestamp"],
//       "svix-signature": req.headers["svix-signature"]
//     })


//     const { data, type } = req.body

//     switch (type) {
//       case 'user.created': {
//         const userData = {
//           _id: data.id,
//           email: data.email_addresses[0].email_address,
//           name: data.first_name + " " + data.last_name,
//           imageUrl: data.image_url,
//         }
//         await User.create(userData)
//         res.json({})
//         break;
//       }

//       case 'user.updated': {
//         const userData = {
//           email: data.email_addresses[0].email_address,
//           name: data.first_name + " " + data.last_name,
//           imageUrl: data.image_url,
//         }
//         await User.findByIdAndUpdate(data.id, userData)
//         res.json({})
//         break;
//       }

//       case 'user.deleted': {
//         await User.findByIdAndDelete(data.id)
//         res.json({})
//         break;
//       }

//       default:
//         break;
//     }

//   } catch (error) {
//     res.json({ success: false, message: error.message })
//   }
// }

// const stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY)

// export const stripeWebhooks = async (request, response) => {
//   const sig = request.headers['stripe-signature'];

//   let event;

//   try {
//     event = Stripe.webhooks.constructEvent(request.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
//   }
//   catch (err) {
//     return response.status(400).send(`Webhook Error: ${err.message}`);
//   }
    

//    // Handle the event
//    switch (event.type) {
//     case 'payment_intent.succeeded':{
//       const paymentIntent = event.data.object;
//       const paymentIntentId = paymentIntent.id;

//      const session = await stripeInstance.checkout.sessions.list({
//       payment_intent: paymentIntentId
//      })

//      const {purchaseId} = session.data[0].metadata;

//      const purchaseData = await Purchase.findById(purchaseId)
//      const userData = await User.findById(purchaseData.userId)
//      const courseData = await Course.findById(purchaseData.courseId.toString())

//      courseData.enrolledStudents.push(userData._id)
//      await courseData.save()

//      userData.enrolledCourses.push(courseData._id)
//      await userData.save()

//      purchaseData.status = 'completed'
//      await purchaseData.save()

//       break;
//     }
   
//     case 'payment_intent.payment_failed':
//       {
//        const paymentIntent = event.data.object;
//       const paymentIntentId = paymentIntent.id;

//      const session = await stripeInstance.checkout.sessions.list({
//       payment_intent: paymentIntentId
//      })

//      const {purchaseId} = session.data[0].metadata;
//      const purchaseData = await Purchase.findById(purchaseId)
//      purchaseData.status = 'failed'
//      await purchaseData.save()

//       break;
//     }
//     // ... handle other event types
//     default:
//       console.log(`Unhandled event type ${event.type}`);
//   }

//   // Return a response to acknowledge receipt of the event
//   response.json({received: true});
// }
import { Webhook } from "svix";
import User from "../models/User.js";
import Stripe from "stripe";
import Purchase from "../models/Purchase.js";
import Course from "../models/Course.js";

// ==========================================
// CLERK WEBHOOK
// ==========================================

export const clerkWebhooks = async (req, res) => {
  try {
    const whook = new Webhook(process.env.CLERK_WEBHOOK_SECRET);

    await whook.verify(JSON.stringify(req.body), {
      "svix-id": req.headers["svix-id"],
      "svix-timestamp": req.headers["svix-timestamp"],
      "svix-signature": req.headers["svix-signature"],
    });

    const { data, type } = req.body;

    switch (type) {
      case "user.created": {
        const userData = {
          _id: data.id,
          email: data.email_addresses[0].email_address,
          name: data.first_name + " " + data.last_name,
          imageUrl: data.image_url,
        };

        await User.create(userData);

        res.json({});
        break;
      }

      case "user.updated": {
        const userData = {
          email: data.email_addresses[0].email_address,
          name: data.first_name + " " + data.last_name,
          imageUrl: data.image_url,
        };

        await User.findByIdAndUpdate(data.id, userData);

        res.json({});
        break;
      }

      case "user.deleted": {
        await User.findByIdAndDelete(data.id);

        res.json({});
        break;
      }

      default:
        res.json({});
        break;
    }
  } catch (error) {
    res.json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// STRIPE INSTANCE
// ==========================================

const stripeInstance = new Stripe(
  process.env.STRIPE_SECRET_KEY
);

// ==========================================
// STRIPE WEBHOOK
// ==========================================

export const stripeWebhooks = async (request, response) => {
  const sig = request.headers["stripe-signature"];

  let event;

  // Verify Stripe webhook
  try {
    event = Stripe.webhooks.constructEvent(
      request.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );

    console.log("STRIPE EVENT:", event.type);
  } catch (err) {
    console.log("Webhook Error:", err.message);

    return response
      .status(400)
      .send(`Webhook Error: ${err.message}`);
  }

  // ==========================================
  // HANDLE STRIPE EVENTS
  // ==========================================

  try {
    switch (event.type) {

      // ======================================
      // PAYMENT SUCCESS
      // ======================================

      case "checkout.session.completed": {
        const session = event.data.object;

        console.log(
          "CHECKOUT SESSION:",
          session.id
        );

        console.log(
          "SESSION METADATA:",
          session.metadata
        );

        const purchaseId =
          session.metadata?.purchaseId;

        if (!purchaseId) {
          console.log(
            "Purchase ID not found in metadata"
          );
          break;
        }

        // Find Purchase
        const purchaseData =
          await Purchase.findById(purchaseId);

        if (!purchaseData) {
          console.log(
            "Purchase not found:",
            purchaseId
          );
          break;
        }

        // Find User
        const userData =
          await User.findById(
            purchaseData.userId
          );

        if (!userData) {
          console.log(
            "User not found:",
            purchaseData.userId
          );
          break;
        }

        // Find Course
        const courseData =
          await Course.findById(
            purchaseData.courseId
          );

        if (!courseData) {
          console.log(
            "Course not found:",
            purchaseData.courseId
          );
          break;
        }

        // Add student to course
        if (
          !courseData.enrolledStudents.includes(
            userData._id
          )
        ) {
          courseData.enrolledStudents.push(
            userData._id
          );

          await courseData.save();
        }

        // Add course to user
        if (
          !userData.enrolledCourses.includes(
            courseData._id
          )
        ) {
          userData.enrolledCourses.push(
            courseData._id
          );

          await userData.save();
        }

        // Update Purchase Status
        purchaseData.status = "completed";

        await purchaseData.save();

        console.log(
          "PURCHASE COMPLETED:",
          purchaseId
        );

        break;
      }

      // ======================================
      // PAYMENT FAILED
      // ======================================

      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object;

        const paymentIntentId =
          paymentIntent.id;

        console.log(
          "PAYMENT FAILED:",
          paymentIntentId
        );

        const session =
          await stripeInstance.checkout.sessions.list(
            {
              payment_intent: paymentIntentId,
            }
          );

        if (!session.data.length) {
          console.log(
            "Checkout session not found"
          );
          break;
        }

        const purchaseId =
          session.data[0].metadata?.purchaseId;

        if (!purchaseId) {
          console.log(
            "Purchase ID not found"
          );
          break;
        }

        const purchaseData =
          await Purchase.findById(purchaseId);

        if (!purchaseData) {
          console.log(
            "Purchase not found:",
            purchaseId
          );
          break;
        }

        purchaseData.status = "failed";

        await purchaseData.save();

        console.log(
          "PURCHASE FAILED:",
          purchaseId
        );

        break;
      }

      // ======================================
      // OTHER EVENTS
      // ======================================

      default:
        console.log(
          `Unhandled event type: ${event.type}`
        );
    }

    // Tell Stripe webhook was received
    response.json({
      received: true,
    });

  } catch (error) {
    console.log(
      "Stripe webhook processing error:",
      error.message
    );

    response.status(500).json({
      success: false,
      message: error.message,
    });
  }
};