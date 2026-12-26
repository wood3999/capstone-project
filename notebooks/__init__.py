# makes my imports easier from the backend. 
# Now I can do "from notebooks import process_photo"
from .process_photos import process_photo, find_pieces
from .fen_generator import generate_fen_pieces, create_piece_board, rule_out_castle_rights