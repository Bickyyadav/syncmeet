"use client"
import { Button } from '@/components/ui/button';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify';

import { ZegoUIKitPrebuilt } from "@zegocloud/zego-uikit-prebuilt";



const page = () => {
  const params = useParams();
  const roomID = params.roomId;
  const { data: session, status } = useSession();
  const router = useRouter()
  const containerRef = useRef(null) //ref for video container element
  const [zp, setZp] = useState(null)
  const [isInMeeting, setIsInMeeting] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      toast.error('First sign in and then join meeting');
      router.push('/user-auth');
    }
    if (status === 'authenticated' && session?.user?.name && containerRef.current) {
      joinMeeting(containerRef.current)
    }
  }, [status, session, router])




  useEffect(() => {
    return () => {
      if (zp) {
        zp.destroy()
      }
    }
  }, [zp])


  const endMeeting = () => {
    if (zp) {
      zp.destroy();
    }
    toast.success('Meeting end succesfully')
    setZp(null);
    setIsInMeeting(false)
    router.push('/')
  }

  // generate Kit Token
  const joinMeeting = async (element) => {
    const appID = Number(process.env.NEXT_PUBLIC_ZEGO_APP_ID);
    const serverSecret = process.env.NEXT_PUBLIC_ZEGO_SERVER_SECRET;
    if (!appID || !serverSecret) {
      console.error("ZEGO_APP_ID or ZEGO_SERVER_SECRET is not defined");
      return;
    }
    const userID = session?.user?.id || Date.now().toString();
    const userName = session?.user?.name || "Guest";
    const kitToken = ZegoUIKitPrebuilt.generateKitTokenForTest(appID, serverSecret, roomID, userID, userName);


    // Create instance object from Kit Token.
    const zegoInstance = ZegoUIKitPrebuilt.create(kitToken);
    if (!zegoInstance) {
      console.error("Failed to create ZegoUIKitPrebuilt instance");
      return;
    }
    setZp(zegoInstance)

    // start the call
    zegoInstance.joinRoom({
      container: element,
      sharedLinks: [
        {
          name: 'join via this link',
          url: `${window.location.origin}/video-meeting/${roomID}`
        },
      ],
      scenario: {
        mode: ZegoUIKitPrebuilt.GroupCall, // To implement 1-on-1 calls, modify the parameter here to [ZegoUIKitPrebuilt.OneONoneCall].
      },
      showAudioVideoSettingsButton: true,
      showScreenSharingButton: true,
      showTurnOffRemoteCameraButton: true,
      showTurnOffRemoteMicrophoneButton: true,
      showRemoveUserButton: true,
      onLeaveRoom: () => {
        endMeeting();
      },
      onJoinRoom: () => {
        toast.success('Meeting joined succesfully')
        setIsInMeeting(true);
      },

    });
  };


  return (
    <div className="flex flex-col min-h-screen bg-gray-100 dark:bg-gray-900">
      <div
        className={`flex-grow flex flex-col md:flex-row relative ${isInMeeting ? "h-screen" : ""
          }`}
      >
        <div
          ref={containerRef}
          className="video-container flex-grow"
          style={{ height: isInMeeting ? "100%" : "calc(100vh - 4rem)" }}
        ></div>
      </div>
      {!isInMeeting && (
        <div className="flex flex-col">
          <div className="p-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">
              Meeting Info
            </h2>
            <p className="mb-4 text-gray-600 dark:text-gray-300">
              Participant - {session?.user?.name || "You"}
            </p>
            <Button
              onClick={endMeeting}
              className="w-full bg-red-500 hover:bg-red-200 text-white hover:text-black"
            >
              End Meeting
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 bg-gray-200 dark:bg-gray-700">
            <div className="text-center">
              <Image
                src="/images/videoQuality.jpg"
                alt="Feature 1"
                width={150}
                height={150}
                className="mx-auto mb-2 rounded-full"
              />
              <h3 className="text-lg font-semibold mb-1 text-gray-800 dark:text-white">
                HD Video Quality
              </h3>
              <p className='text-sm text-gray-600 dark:text-gray-300'>
                Experience crystal clear video calls
              </p>
            </div>
            <div className="text-center">
              <Image
                src="/images/screenShare.jpg"
                alt="Feature 1"
                width={150}
                height={150}
                className="mx-auto mb-2 rounded-full"
              />
              <h3 className="text-lg font-semibold mb-1 text-gray-800 dark:text-white">
                Screen Sharing
              </h3>
              <p className='text-sm text-gray-600 dark:text-gray-300'>
                Easily  share your screen with participant
              </p>
            </div>
            <div className="text-center">
              <Image
                src="/images/videoSecure.jpg"
                alt="Feature 1"
                width={150}
                height={150}
                className="mx-auto mb-2 rounded-full"
              />
              <h3 className="text-lg font-semibold mb-1 text-gray-800 dark:text-white">
                Secure Meetings
              </h3>
              <p className='text-sm text-gray-600 dark:text-gray-300'>
                Your meetings are protected and private
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default page