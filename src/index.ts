import express from 'express';
import {json} from 'body-parser';
import authRoutes from './routes/authRoutes';
import conversationsRoutes from './routes/conversationsRoute';
import messageRoutes from './routes/messageRouter';
import http from 'http';
import { Server } from 'socket.io';
import { saveMessage } from './controllers/messageController';
import contactRoutes from './routes/contactRoutes';
import './cron/cronJob'

const app = express();
const server = http.createServer(app);


app.use(json());
const io = new Server(server , {
    cors:{
        origin : "*"
    }
})

app.use('/auth',authRoutes);
app.use('/conversations',conversationsRoutes);
app.use('/messages',messageRoutes);
app.use('/contacts',contactRoutes);

io.on('connection',(socket)=>{
    console.log('A user connected' , socket.id);
    
    socket.on('joinConversation',(conversationId)=>{
        socket.join(conversationId);
        console.log('User joined conversation : ' + conversationId);
    })

    socket.on('sendMessage',async(message)=>{
        const {conversationId , senderId , content} = message;
        try{
           const savedMessage = await saveMessage(conversationId,senderId,content);
           console.log("sendMessage");
           console.log(savedMessage);

           io.to(conversationId).emit('receiveMessage', savedMessage);

           io.emit('conversationUpdated',{
            conversationId,
            lastMessage:savedMessage.content,
            lastMessageTime:savedMessage.created_at
           })
        }catch(error){
            console.log('Failed to send message',error);
        }
    })

    socket.on('disconnect',()=>{
        console.log('User Disconnected',socket.id)
    })
})

const PORT = process.env.PORT || 6000;

server.listen(PORT , ()=>{
    console.log(`Server with Socket.IO running at port ${PORT}`)
})
