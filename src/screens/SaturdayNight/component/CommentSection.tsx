import { View, Text, Modal, StyleSheet, TextInput, TouchableOpacity, FlatList, Keyboard, ToastAndroid, ScrollView } from 'react-native'
import React, { useCallback, useEffect, useState } from 'react'
import { screenHeight, screenWidth } from '../../../constant'
import FastImage from '@d11/react-native-fast-image'
import { fetchComment, makeCommentInEpisode } from '../../../Util'
import { useSelector } from 'react-redux'
import { collection, doc, getFirestore, onSnapshot, orderBy, query, serverTimestamp, setDoc, updateDoc } from '@react-native-firebase/firestore';
import { getApp } from '@react-native-firebase/app'
import Feather from 'react-native-vector-icons/Feather'
import { getDeviceToken } from '../../../helpers/notification'

const CommentSection = ({
    heading = '',
    storyid = '',
    isLive = false,
    comments = []
}: {
    heading?: string;
    storyid: string;
    isLive?: boolean;
    comments?: any[];
}) => {


    const app = getApp();
    const db = getFirestore(app, 'retrofm-saturday-night-comments-live');

    const [allComments, setAllComments] = useState<any>([])
    const [liveUsers, setLiveUsers] = useState(0)

    useEffect(() => {
        if (comments && !isLive) {
            setAllComments(comments)
        }
    }, [comments])

    useEffect(() => {
        if (isLive) return
        fetchComments()
    }, [])

    useEffect(() => {
        if (!isLive) return
        const q = query(
            collection(db, 'live-comments', storyid, 'Comments'),
            orderBy('timestamp', 'desc')
        );
        const unsubscribe = onSnapshot(q, snapshot => {
            const comments = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            setAllComments(comments);
            // snapshot.docChanges().forEach((change: any) => {
            //     const newComment = {
            //         id: change.doc.id,
            //         ...change.doc.data(),
            //     };
            //     setAllComments((prev: any) => {
            //         // avoid duplicates
            //         const exists = prev.find((c: any) => c.id === newComment.id);
            //         if (exists) return prev;
            //         console.log(prev);
            //         console.log(newComment);


            //         // latest at top
            //         return [newComment, ...prev];
            //     });

            // })
        })
        return () => unsubscribe();
    }, [storyid]);

    useEffect(() => {
        if (!isLive) return

        const q = query(
            collection(db, 'live-view', storyid, 'Viewers')
        );

        const unsubscribe = onSnapshot(q, async snapshot => {
            const devicetoken = await getDeviceToken()

            // snapshot.docs.forEach(docSnap => {
            //     console.log('Viewer ID:', docSnap.id);     // 👈 userId
            //     console.log('Viewer Data:', docSnap.data());
            // });


            const count = snapshot.size;
            setLiveUsers(count)
            try {
                await setDoc(
                    doc(db, 'live-view', storyid, 'Viewers', devicetoken),
                    {
                        live_count: 1
                    }, { merge: true });
            } catch (err) {
                console.log('live_count update error:', err);
            }

        });

        return () => unsubscribe();
    }, []);

    const fetchComments = async () => {
        const param = {
            episodeId: storyid
        }
        const frmdata = new FormData();
        for (const [key, value] of Object.entries(param)) {
            frmdata.append(key, value);
        }

        const response: any = await fetchComment(frmdata);
        const resStatus = response?.data?.status;

        if (resStatus === true) {
            console.log('db comentws - ', response?.data?.details);

            setAllComments(response?.data?.details ?? [])
        } else {
            ToastAndroid.show(response?.data?.message, ToastAndroid.SHORT);
        }
    }

    const formatCommentTime = (timestamp: any) => {
        if (!timestamp) return '';

        const date = timestamp.toDate();
        const now = new Date();

        const diff = (now.getTime() - date.getTime()) / 1000; // seconds

        if (diff < 60) {
            return `${Math.floor(diff)}s ago`;
        }

        if (diff < 3600) {
            return `${Math.floor(diff / 60)}m ago`;
        }

        if (diff < 7200) {
            return `${Math.floor(diff / 3600)}h ago`;
        }

        return date.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const RenderItem = useCallback(({ item }: any) => {
        const date = new Date(item?.timestamp?.seconds * 1000);
        return (
            <View style={styles.card}>
                <FastImage
                    source={{
                        uri: item?.profile_image,
                        priority: 'high'
                    }}
                    style={styles.cardImage}
                    resizeMode='cover'
                />
                <View style={{ flex: 1, paddingLeft: 10 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={[styles.title, { }]} numberOfLines={1}>
                            {item?.name}
                        </Text>
                        <Text style={[styles.subTitle, {  fontWeight: '400', fontSize: 10 }]}>
                            {" "}{formatCommentTime(item?.timestamp)}
                        </Text>
                    </View>
                    <Text style={styles.subTitle}>{item?.comment}</Text>
                </View>
            </View>
        )
    }, [])

    return (
        <View style={styles.content}>
            <Text style={styles.heading}>{heading}</Text>
            {
                isLive &&
                <View style={[styles.liveCounterContainer]}>
                    <Feather
                        name='eye'
                        size={16}
                        color='#000'
                    />
                    <Text style={{ color: '#000', marginLeft: 5 }}>{liveUsers}</Text>
                </View>
            }
            <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
                {
                    allComments.length > 0 &&
                    allComments.map((cmt: any, index: number) => <RenderItem key={index} item={cmt} />)
                }
            </ScrollView>

        </View>
    )
}

export default CommentSection

const styles = StyleSheet.create({
    heading: {
        fontSize: 16,
        color: '#000',
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 10
    },
    content: {
        flex: 1,
        paddingHorizontal: 10,
        paddingTop: 20,
        backgroundColor: "#fff",
        borderTopLeftRadius: 15,
        borderTopRightRadius: 15,
        marginTop: 20
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    liveCounterContainer: {
        position: 'absolute',
        top: 20,
        right: 10,
        flexDirection: 'row',
        alignItems: 'center'
    },
    input: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#c4c2c2',
        paddingTop: 0,
        paddingBottom: 0,
        height: 40,
        borderRadius: 20,
        paddingLeft: 10
    },
    button: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        // backgroundColor: 'red'
    },
    buttonLabel: {
        fontSize: 12,
        color: "#000"
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10
    },
    cardImage: {
        width: 40,
        height: 40,
        borderRadius: 20
    },
    title: {
        flexShrink: 1,
        fontSize: 13,
        fontWeight: 'bold',
        color: "#000"
    },
    subTitle: {
        fontSize: 12,
        color: "#000",
        marginTop: 3
    }
})