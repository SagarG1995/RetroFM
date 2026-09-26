import { View, Text, Modal, StyleSheet } from 'react-native'
import React, { FC } from 'react'
import WebView from 'react-native-webview'

interface WebviewModalInterface {
  onClose: (status: number) => void,
  uri: string
}

const WebviewModal: FC<WebviewModalInterface> = ({
  onClose,
  uri
}) => {
  return (
    <Modal
      animationType='fade'
      onRequestClose={() => onClose(-2)}
    >
      <View style={styles.container}>
        <WebView
          originWhitelist={['*']}
          useWebKit
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction
          javaScriptEnabled
          scrollEnabled={true}
          source={{ uri: uri }}
          onNavigationStateChange={(navState) => {
            const title = navState?.title.toLowerCase()
            console.log(JSON.stringify(navState));
            if (title === 'payment success') {
              setTimeout(() => {
                onClose(1)                
              }, 1500);
            } else if (title === 'payment failed') {
              setTimeout(() => {
                onClose(0)                
              }, 1500);
            }
            else if (navState.title === 'payment cancelled') {
              setTimeout(() => {
                onClose(-1)                
              }, 1500);
            }
          }}
        />
      </View>
    </Modal>
  )
}

export default WebviewModal

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'red',
  }
})