import { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native'
import { supabase } from '../services/supabase'

export default function PerfilScreen() {
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    buscarPerfil()
  }, [])

  async function buscarPerfil() {
    const { data: userData } = await supabase.auth.getUser()

    if (!userData.user) return

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userData.user.id)
      .single()

    if (error) {
      Alert.alert('Erro', error.message)
      return
    }

    setProfile(data)
  }

  async function sair() {
    await supabase.auth.signOut()
  }

  if (!profile) {
    return (
      <View style={styles.container}>
        <Text style={styles.titulo}>Carregando perfil...</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Meu Perfil</Text>

      <View style={styles.card}>
        <Text style={styles.nome}>{profile.nome}</Text>
        <Text style={styles.info}>Role: {profile.role}</Text>
        <Text style={styles.info}>XP: {profile.xp}</Text>
        <Text style={styles.info}>Nível: {profile.nivel}</Text>
        <Text style={styles.info}>Mana: {profile.mana}</Text>
        <Text style={styles.info}>HP: {profile.hp}</Text>
        <Text style={styles.info}>
          Status: {profile.banido ? 'Banido' : 'Ativo'}
        </Text>
      </View>

      <TouchableOpacity style={styles.botaoSair} onPress={sair}>
        <Text style={styles.textoBotao}>Sair</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101820',
    padding: 24,
    justifyContent: 'center'
  },
  titulo: {
    fontSize: 30,
    color: '#f5c542',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20
  },
  card: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 12,
    marginBottom: 20
  },
  nome: {
    fontSize: 22,
    color: '#101820',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12
  },
  info: {
    color: '#374151',
    fontSize: 16,
    marginTop: 6
  },
  botaoSair: {
    backgroundColor: '#b91c1c',
    padding: 14,
    borderRadius: 8
  },
  textoBotao: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold'
  }
})