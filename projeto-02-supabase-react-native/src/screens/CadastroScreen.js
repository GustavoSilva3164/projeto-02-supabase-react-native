import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native'
import { supabase } from '../services/supabase'

export default function CadastroScreen({ navigation }) {
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [loading, setLoading] = useState(false)

  async function cadastrar() {
    if (!nome || !email || !senha) {
      Alert.alert('Erro', 'Preencha todos os campos')
      return
    }

    setLoading(true)

    const { data, error } = await supabase.auth.signUp({
      email,
      password: senha
    })

if (error) {
  console.log('ERRO COMPLETO:', error)
  setLoading(false)
  Alert.alert('Erro no cadastro', error.message || JSON.stringify(error))
  return
}

    const user = data.user

    if (user) {
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: user.id,
          nome,
          role: 'jogador'
        })

      if (profileError) {
        setLoading(false)
        Alert.alert('Erro ao criar perfil', profileError.message)
        return
      }
    }

    setLoading(false)
    Alert.alert('Sucesso', 'Conta criada com sucesso')
    navigation.navigate('Login')
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Criar Conta</Text>
      <Text style={styles.subtitulo}>Todo novo usuário começa como jogador</Text>

      <TextInput
        style={styles.input}
        placeholder="Nome"
        value={nome}
        onChangeText={setNome}
      />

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

      <TouchableOpacity style={styles.botao} onPress={cadastrar} disabled={loading}>
        <Text style={styles.textoBotao}>
          {loading ? 'Cadastrando...' : 'Cadastrar'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.link}>Já tenho conta</Text>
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
    fontSize: 15,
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