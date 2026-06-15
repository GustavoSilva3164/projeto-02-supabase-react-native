import { useEffect, useState } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { supabase } from './src/services/supabase'
import AppNavigator from './src/navigation/AppNavigator'

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    verificarSessao()

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => {
      data.subscription.unsubscribe()
    }
  }, [])

  async function verificarSessao() {
    const { data } = await supabase.auth.getSession()

    setSession(data.session)
    setLoading(false)
  }

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    )
  }

  return <AppNavigator session={session} />
}