import { useEffect, useState } from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { ActivityIndicator, View } from 'react-native'
import { supabase } from '../services/supabase'

import LoginScreen from '../screens/LoginScreen'
import CadastroScreen from '../screens/CadastroScreen'
import MestreHomeScreen from '../screens/MestreHomeScreen'
import JogadorHomeScreen from '../screens/JogadorHomeScreen'
import PerfilScreen from '../screens/PerfilScreen'
import PersonagensScreen from '../screens/PersonagensScreen'
import BuildsScreen from '../screens/BuildsScreen'
import ComposicoesScreen from '../screens/ComposicoesScreen'
import EquipamentosScreen from '../screens/EquipamentosScreen'
import UsuariosScreen from '../screens/UsuariosScreen'
import DenunciasScreen from '../screens/DenunciasScreen'

const Stack = createNativeStackNavigator()

export default function AppNavigator({ session }) {
  const [profile, setProfile] = useState(null)
  const [loadingProfile, setLoadingProfile] = useState(true)

  useEffect(() => {
    if (session) {
      buscarPerfil()
    } else {
      setProfile(null)
      setLoadingProfile(false)
    }
  }, [session])

  async function buscarPerfil() {
    setLoadingProfile(true)

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single()

    if (!error) {
      setProfile(data)
    }

    setLoadingProfile(false)
  }

  if (session && loadingProfile) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    )
  }

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {!session ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Cadastro" component={CadastroScreen} />
          </>
        ) : profile?.role === 'mestre' ? (
          <>
            <Stack.Screen name="MestreHome" component={MestreHomeScreen} options={{ title: 'Painel do Mestre' }} />
            <Stack.Screen name="Personagens" component={PersonagensScreen} />
            <Stack.Screen name="Equipamentos" component={EquipamentosScreen} />
            <Stack.Screen name="Builds" component={BuildsScreen} />
            <Stack.Screen name="Composicoes" component={ComposicoesScreen} />
            <Stack.Screen name="Usuarios" component={UsuariosScreen} options={{ title: 'Gerenciar Usuários' }} />
            <Stack.Screen name="Denuncias" component={DenunciasScreen} options={{ title: 'Denúncias' }} />
            <Stack.Screen name="Perfil" component={PerfilScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="JogadorHome" component={JogadorHomeScreen} options={{ title: 'Painel do Jogador' }} />
            <Stack.Screen name="Personagens" component={PersonagensScreen} />
            <Stack.Screen name="Builds" component={BuildsScreen} />
            <Stack.Screen name="Composicoes" component={ComposicoesScreen} />
            <Stack.Screen name="Perfil" component={PerfilScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  )
}