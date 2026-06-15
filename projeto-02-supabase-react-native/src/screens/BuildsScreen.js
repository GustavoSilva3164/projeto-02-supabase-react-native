import { useEffect, useState } from 'react'
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  View,
  Image,
  Modal,
  ScrollView
} from 'react-native'
import { supabase } from '../services/supabase'
import { imagensPersonagens } from '../data/imagensPersonagens'
import { imagensEquipamentos } from '../data/imagensEquipamentos'
import { geralStatus } from '../data/geralStatus'

export default function BuildsScreen() {
  const [builds, setBuilds] = useState([])
  const [personagens, setPersonagens] = useState([])
  const [equipamentos, setEquipamentos] = useState([])
  const [profile, setProfile] = useState(null)

  const [titulo, setTitulo] = useState('')
  const [personagemId, setPersonagemId] = useState('')
  const [armaId, setArmaId] = useState('')
  const [escudoId, setEscudoId] = useState('')
  const [acessorioId, setAcessorioId] = useState('')
  const [cartas, setCartas] = useState('')
  const [descricao, setDescricao] = useState('')
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [statusAberto, setStatusAberto] = useState(null)

  useEffect(() => {
    buscarPerfil()
    listarPersonagens()
    listarEquipamentos()
    listarBuilds()
  }, [])

  async function buscarPerfil() {
    const { data: userData } = await supabase.auth.getUser()

    if (!userData.user) return

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userData.user.id)
      .single()

    setProfile(data)
  }

  async function listarPersonagens() {
    const { data, error } = await supabase
      .from('personagens')
      .select('*')
      .order('nome', { ascending: true })

    if (error) {
      Alert.alert('Erro', error.message)
      return
    }

    setPersonagens(data || [])
  }

  async function listarEquipamentos() {
    const { data, error } = await supabase
      .from('equipamentos')
      .select('*')
      .order('nome', { ascending: true })

    if (error) {
      Alert.alert('Erro', error.message)
      return
    }

    setEquipamentos(data || [])
  }

  async function listarBuilds() {
    const { data, error } = await supabase
      .from('builds')
      .select(`
        *,
        personagens (
          nome
        ),
        profiles (
          nome
        ),
        arma:equipamentos!builds_arma_id_fkey (
          nome,
          imagem_key
        ),
        escudo:equipamentos!builds_escudo_id_fkey (
          nome,
          imagem_key
        ),
        acessorio:equipamentos!builds_acessorio_id_fkey (
          nome,
          imagem_key
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      Alert.alert('Erro', error.message)
      return
    }

    setBuilds(data || [])
  }

  function calcularNivel(xp) {
    if (xp >= 450) return 4
    if (xp >= 250) return 3
    if (xp >= 100) return 2
    return 1
  }

  async function adicionarXp(usuarioId, valor) {
    const { data } = await supabase
      .from('profiles')
      .select('xp, hp')
      .eq('id', usuarioId)
      .single()

    if (!data) return

    const novoXp = data.xp + valor
    const novoNivel = calcularNivel(novoXp)

    await supabase
      .from('profiles')
      .update({
        xp: novoXp,
        nivel: novoNivel,
        mana: 3 + novoNivel,
        hp: Math.min(data.hp + 2, 100)
      })
      .eq('id', usuarioId)
  }

  async function criarBuild() {
    if (!titulo || !personagemId) {
      Alert.alert('Erro', 'Informe o título e escolha um personagem')
      return
    }

    const { data: userData } = await supabase.auth.getUser()

    const { error } = await supabase
      .from('builds')
      .insert({
        titulo,
        personagem_id: personagemId,
        arma_id: armaId || null,
        escudo_id: escudoId || null,
        acessorio_id: acessorioId || null,
        cartas,
        descricao,
        usuario_id: userData.user.id
      })

    if (error) {
      Alert.alert('Erro ao criar build', error.message)
      return
    }

    await adicionarXp(userData.user.id, 20)

    setTitulo('')
    setPersonagemId('')
    setArmaId('')
    setEscudoId('')
    setAcessorioId('')
    setCartas('')
    setDescricao('')
    setMostrarFormulario(false)

    listarBuilds()
  }

  async function excluirBuild(id) {
    const { error } = await supabase
      .from('builds')
      .delete()
      .eq('id', id)

    if (error) {
      Alert.alert('Erro ao excluir', error.message)
      return
    }

    listarBuilds()
  }

  async function recomendarBuild(item) {
    const { error } = await supabase
      .from('builds')
      .update({
        recomendada: !item.recomendada
      })
      .eq('id', item.id)

    if (error) {
      Alert.alert('Erro', error.message)
      return
    }

    listarBuilds()
  }

  function abrirStatusEquipamento(imagemKey) {
    const status = geralStatus.equipamentos[imagemKey]

    if (!status) {
      Alert.alert('Status', 'Status detalhado ainda não cadastrado.')
      return
    }

    setStatusAberto(status)
  }

  function podeExcluir(item) {
    if (profile?.role === 'mestre') return true
    if (profile?.id === item.usuario_id) return true
    return false
  }

  function armas() {
    return equipamentos.filter((item) => item.tipo === 'arma')
  }

  function escudos() {
    return equipamentos.filter((item) => item.tipo === 'escudo')
  }

  function acessorios() {
    return equipamentos.filter((item) => item.tipo === 'acessorio')
  }

  function renderEquipamentoEscolha(lista, selecionado, setSelecionado) {
    return (
      <FlatList
        data={lista}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.equipamentoOpcao,
              selecionado === item.id && styles.equipamentoSelecionado
            ]}
            onPress={() => setSelecionado(item.id)}
          >
            {item.imagem_key && imagensEquipamentos[item.imagem_key] ? (
              <Image
                source={imagensEquipamentos[item.imagem_key]}
                style={styles.equipamentoImagem}
              />
            ) : null}
            <Text style={styles.equipamentoTexto}>{item.nome}</Text>
          </TouchableOpacity>
        )}
      />
    )
  }

  function renderItemBuild({ item }) {
    const personagemNome = item.personagens?.nome
    const imagemPersonagem = imagensPersonagens[personagemNome]

    return (
      <View style={styles.item}>
        {imagemPersonagem ? (
          <Image source={imagemPersonagem} style={styles.imagemPersonagem} />
        ) : null}

        <Text style={styles.nome}>{item.titulo}</Text>
        <Text style={styles.info}>Personagem: {personagemNome || 'Não informado'}</Text>
        <Text style={styles.info}>Autor: {item.profiles?.nome || 'Usuário'}</Text>

        <View style={styles.equipamentosLinha}>
          {item.arma?.imagem_key && imagensEquipamentos[item.arma.imagem_key] ? (
            <TouchableOpacity
              style={styles.equipamentoCard}
              onPress={() => abrirStatusEquipamento(item.arma.imagem_key)}
            >
              <Image
                source={imagensEquipamentos[item.arma.imagem_key]}
                style={styles.equipamentoImagemGrande}
              />
              <Text style={styles.equipamentoNome}>{item.arma.nome}</Text>
            </TouchableOpacity>
          ) : null}

          {item.escudo?.imagem_key && imagensEquipamentos[item.escudo.imagem_key] ? (
            <TouchableOpacity
              style={styles.equipamentoCard}
              onPress={() => abrirStatusEquipamento(item.escudo.imagem_key)}
            >
              <Image
                source={imagensEquipamentos[item.escudo.imagem_key]}
                style={styles.equipamentoImagemGrande}
              />
              <Text style={styles.equipamentoNome}>{item.escudo.nome}</Text>
            </TouchableOpacity>
          ) : null}

          {item.acessorio?.imagem_key && imagensEquipamentos[item.acessorio.imagem_key] ? (
            <TouchableOpacity
              style={styles.equipamentoCard}
              onPress={() => abrirStatusEquipamento(item.acessorio.imagem_key)}
            >
              <Image
                source={imagensEquipamentos[item.acessorio.imagem_key]}
                style={styles.equipamentoImagemGrande}
              />
              <Text style={styles.equipamentoNome}>{item.acessorio.nome}</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <Text style={styles.info}>Cartas: {item.cartas || 'Não informado'}</Text>

        {item.descricao ? (
          <Text style={styles.descricao}>{item.descricao}</Text>
        ) : null}

        {item.recomendada ? (
          <Text style={styles.selo}>Recomendada pelo Mestre</Text>
        ) : null}

        {profile?.role === 'mestre' && (
          <TouchableOpacity
            style={styles.botaoRecomendar}
            onPress={() => recomendarBuild(item)}
          >
            <Text style={styles.textoBotaoClaro}>
              {item.recomendada ? 'Remover recomendação' : 'Recomendar build'}
            </Text>
          </TouchableOpacity>
        )}

        {podeExcluir(item) && (
          <TouchableOpacity
            style={styles.botaoExcluir}
            onPress={() => excluirBuild(item.id)}
          >
            <Text style={styles.textoBotaoClaro}>Excluir</Text>
          </TouchableOpacity>
        )}
      </View>
    )
  }

  return (
    <>
      <FlatList
        style={styles.container}
        contentContainerStyle={styles.conteudo}
        data={builds}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <>
            <Text style={styles.titulo}>Builds</Text>

            <TouchableOpacity
              style={styles.botao}
              onPress={() => setMostrarFormulario(!mostrarFormulario)}
            >
              <Text style={styles.textoBotao}>
                {mostrarFormulario ? 'Fechar formulário' : '+ Nova build'}
              </Text>
            </TouchableOpacity>

            {mostrarFormulario && (
              <View style={styles.card}>
                <Text style={styles.cardTitulo}>Criar build</Text>

                <TextInput
                  style={styles.input}
                  placeholder="Título da build"
                  value={titulo}
                  onChangeText={setTitulo}
                />

                <Text style={styles.label}>Personagem</Text>

                <FlatList
                  data={personagens}
                  keyExtractor={(item) => item.id}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={[
                        styles.personagemOpcao,
                        personagemId === item.id && styles.personagemSelecionado
                      ]}
                      onPress={() => setPersonagemId(item.id)}
                    >
                      {imagensPersonagens[item.nome] ? (
                        <Image
                          source={imagensPersonagens[item.nome]}
                          style={styles.personagemImagem}
                        />
                      ) : null}
                      <Text style={styles.personagemTexto}>{item.nome}</Text>
                    </TouchableOpacity>
                  )}
                />

                <Text style={styles.label}>Arma</Text>
                {renderEquipamentoEscolha(armas(), armaId, setArmaId)}

                <Text style={styles.label}>Escudo</Text>
                {renderEquipamentoEscolha(escudos(), escudoId, setEscudoId)}

                <Text style={styles.label}>Acessório</Text>
                {renderEquipamentoEscolha(acessorios(), acessorioId, setAcessorioId)}

                <TextInput
                  style={styles.input}
                  placeholder="Cartas"
                  value={cartas}
                  onChangeText={setCartas}
                />

                <TextInput
                  style={[styles.input, styles.inputDescricao]}
                  placeholder="Descrição da build"
                  value={descricao}
                  onChangeText={setDescricao}
                  multiline
                />

                <TouchableOpacity style={styles.botao} onPress={criarBuild}>
                  <Text style={styles.textoBotao}>Criar Build</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        }
        renderItem={renderItemBuild}
        ListEmptyComponent={
          <Text style={styles.vazio}>Nenhuma build cadastrada ainda.</Text>
        }
      />

      <Modal visible={!!statusAberto} transparent animationType="fade">
        <View style={styles.modalFundo}>
          <View style={styles.modalCard}>
            <ScrollView>
              <Text style={styles.modalTitulo}>{statusAberto?.nome}</Text>
              <Text style={styles.modalSubtitulo}>{statusAberto?.tipo}</Text>

              {statusAberto?.dps ? (
                <Text style={styles.modalDps}>DPS: {statusAberto.dps}</Text>
              ) : null}

              <Text style={styles.modalSecao}>Atributos</Text>
              {statusAberto?.atributos?.map((item, index) => (
                <Text key={index} style={styles.modalTexto}>{item}</Text>
              ))}

              <Text style={styles.modalSecao}>Efeito exclusivo</Text>
              {statusAberto?.exclusivo?.map((item, index) => (
                <Text key={index} style={styles.modalTexto}>{item}</Text>
              ))}

              <Text style={styles.modalSecao}>Skill</Text>
              {statusAberto?.skill?.map((item, index) => (
                <Text key={index} style={styles.modalTexto}>{item}</Text>
              ))}

              <Text style={styles.modalSecao}>Extras</Text>
              {statusAberto?.extras?.map((item, index) => (
                <Text key={index} style={styles.modalTexto}>{item}</Text>
              ))}

              <TouchableOpacity
                style={styles.botaoFechar}
                onPress={() => setStatusAberto(null)}
              >
                <Text style={styles.textoBotaoClaro}>Fechar</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101820'
  },
  conteudo: {
    padding: 16,
    paddingBottom: 40
  },
  titulo: {
    fontSize: 28,
    color: '#f5c542',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16
  },
  card: {
    backgroundColor: '#1f2937',
    padding: 14,
    borderRadius: 10,
    marginTop: 12,
    marginBottom: 16
  },
  cardTitulo: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10
  },
  label: {
    color: '#fff',
    marginBottom: 8,
    marginTop: 8,
    fontWeight: 'bold'
  },
  input: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10
  },
  inputDescricao: {
    minHeight: 80,
    textAlignVertical: 'top'
  },
  botao: {
    backgroundColor: '#f5c542',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10
  },
  textoBotao: {
    color: '#101820',
    textAlign: 'center',
    fontWeight: 'bold'
  },
  textoBotaoClaro: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold'
  },
  personagemOpcao: {
    backgroundColor: '#374151',
    padding: 10,
    borderRadius: 10,
    marginRight: 10,
    marginBottom: 12,
    width: 110,
    alignItems: 'center'
  },
  personagemSelecionado: {
    backgroundColor: '#f5c542'
  },
  personagemImagem: {
    width: 64,
    height: 64,
    borderRadius: 12,
    marginBottom: 6
  },
  personagemTexto: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center'
  },
  equipamentoOpcao: {
    backgroundColor: '#374151',
    padding: 10,
    borderRadius: 10,
    marginRight: 10,
    marginBottom: 12,
    width: 105,
    alignItems: 'center'
  },
  equipamentoSelecionado: {
    backgroundColor: '#f5c542'
  },
  equipamentoImagem: {
    width: 58,
    height: 58,
    resizeMode: 'contain',
    marginBottom: 6
  },
  equipamentoTexto: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  item: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    marginBottom: 12
  },
  imagemPersonagem: {
    width: 90,
    height: 90,
    borderRadius: 14,
    alignSelf: 'center',
    marginBottom: 10
  },
  nome: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#101820',
    textAlign: 'center'
  },
  info: {
    color: '#374151',
    marginTop: 4
  },
  descricao: {
    color: '#111827',
    marginTop: 8
  },
  equipamentosLinha: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: 10
  },
  equipamentoCard: {
    alignItems: 'center',
    margin: 6,
    width: 85
  },
  equipamentoImagemGrande: {
    width: 62,
    height: 62,
    resizeMode: 'contain'
  },
  equipamentoNome: {
    color: '#111827',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 4
  },
  selo: {
    backgroundColor: '#f5c542',
    color: '#101820',
    fontWeight: 'bold',
    padding: 8,
    borderRadius: 8,
    marginTop: 10,
    textAlign: 'center'
  },
  botaoRecomendar: {
    backgroundColor: '#2563eb',
    padding: 10,
    borderRadius: 8,
    marginTop: 10
  },
  botaoExcluir: {
    backgroundColor: '#b91c1c',
    padding: 10,
    borderRadius: 8,
    marginTop: 10
  },
  vazio: {
    color: '#fff',
    textAlign: 'center',
    marginTop: 20
  },
  modalFundo: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 20
  },
  modalCard: {
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 16,
    maxHeight: '85%'
  },
  modalTitulo: {
    color: '#f5c542',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  modalSubtitulo: {
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8
  },
  modalDps: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12
  },
  modalSecao: {
    color: '#60a5fa',
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 4
  },
  modalTexto: {
    color: '#e5e7eb',
    marginBottom: 4
  },
  botaoFechar: {
    backgroundColor: '#b91c1c',
    padding: 12,
    borderRadius: 8,
    marginTop: 16
  }
})