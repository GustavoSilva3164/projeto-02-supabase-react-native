import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native'
import { supabase } from '../services/supabase'

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [loading, setLoading] = useState(false)

  async function fazerLogin() {
    if (!email || !senha) {
      alert('Erro', 'Preencha email e senha')
      return
    }

    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: senha
    })

    setLoading(false)

    if (error) {
      alert('Erro no login', error.message)
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Guardian Builds Hub</Text>
      <Text style={styles.subtitulo}>Entre na sua conta</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Senha"
        value={senha}
        onChangeText={setSenha}
        secureTextEntry
      />

      <TouchableOpacity style={styles.botao} onPress={fazerLogin} disabled={loading}>
        <Text style={styles.textoBotao}>
          {loading ? 'Entrando...' : 'Entrar'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Cadastro')}>
        <Text style={styles.link}>Criar nova conta</Text>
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
    fontWeight: 'bold',
    color: '#f5c542',
    textAlign: 'center',
    marginBottom: 8
  },
  subtitulo: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 24
  },
  input: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 8,
    marginBottom: 12
  },
  botao: {
    backgroundColor: '#f5c542',
    padding: 14,
    borderRadius: 8,
    marginTop: 8
  },
  textoBotao: {
    color: '#101820',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 16
  },
  link: {
    color: '#f5c542',
    textAlign: 'center',
    marginTop: 18,
    fontWeight: 'bold'
  }
})